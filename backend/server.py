from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import os
import json
import uuid
import asyncio
from datetime import datetime
from emergentintegrations.llm.chat import LlmChat, UserMessage
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
import tempfile

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

app = FastAPI(title="Career Prep Platform API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
client = AsyncIOMotorClient(os.environ.get("MONGO_URL"))
db = client[os.environ.get("DB_NAME")]

# Collections
users_collection = db.users
resumes_collection = db.resumes
jobs_collection = db.jobs
skills_collection = db.skills
aptitude_tests_collection = db.aptitude_tests
mock_interviews_collection = db.mock_interviews

# Pydantic Models
class User(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    skills: List[str] = []
    interests: List[str] = []
    preferred_roles: List[str] = []
    created_at: datetime = Field(default_factory=datetime.now)

class ResumeSection(BaseModel):
    type: str  # personal, education, experience, skills, projects, etc.
    content: Dict[str, Any]

class Resume(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    sections: List[ResumeSection]
    ai_feedback: Optional[Dict[str, Any]] = None
    ats_score: Optional[int] = None
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

class Job(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    company: str
    description: str
    required_skills: List[str]
    location: str
    job_type: str
    salary_range: Optional[str] = None
    url: Optional[str] = None

class SkillGapAnalysis(BaseModel):
    user_id: str
    target_role: str
    user_skills: List[str]
    required_skills: List[str]
    missing_skills: List[str]
    skill_match_percentage: float
    recommendations: List[str]

class AptitudeQuestion(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    category: str  # logical, quantitative, verbal
    question: str
    options: List[str]
    correct_answer: int
    explanation: str
    difficulty: str  # easy, medium, hard

class MockInterview(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    job_role: str
    questions: List[str]
    user_responses: List[str]
    ai_feedback: Dict[str, Any]
    overall_score: float
    created_at: datetime = Field(default_factory=datetime.now)

# Initialize LLM Chat
async def get_ai_chat():
    return LlmChat(
        api_key=os.environ.get("EMERGENT_LLM_KEY"),
        session_id=str(uuid.uuid4()),
        system_message="You are a career preparation expert assistant."
    ).with_model("openai", "gpt-4o-mini")

@app.get("/")
async def root():
    return {"message": "Career Prep Platform API"}

# User Management
@app.post("/api/users", response_model=User)
async def create_user(user: User):
    user_dict = user.model_dump()
    result = await users_collection.insert_one(user_dict)
    return user

@app.get("/api/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    user = await users_collection.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return User(**user)

@app.put("/api/users/{user_id}", response_model=User)
async def update_user(user_id: str, user: User):
    user.id = user_id
    user_dict = user.model_dump()
    await users_collection.replace_one({"id": user_id}, user_dict)
    return user

# Resume Management
@app.post("/api/resumes", response_model=Resume)
async def create_resume(resume: Resume):
    resume_dict = resume.model_dump()
    result = await resumes_collection.insert_one(resume_dict)
    return resume

@app.get("/api/resumes/{resume_id}", response_model=Resume)
async def get_resume(resume_id: str):
    resume = await resumes_collection.find_one({"id": resume_id})
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return Resume(**resume)

@app.get("/api/users/{user_id}/resumes")
async def get_user_resumes(user_id: str):
    resumes = []
    async for resume in resumes_collection.find({"user_id": user_id}):
        resumes.append(Resume(**resume))
    return resumes

@app.put("/api/resumes/{resume_id}", response_model=Resume)
async def update_resume(resume_id: str, resume: Resume):
    resume.id = resume_id
    resume.updated_at = datetime.now()
    resume_dict = resume.model_dump()
    await resumes_collection.replace_one({"id": resume_id}, resume_dict)
    return resume

# AI Resume Feedback
@app.post("/api/resumes/{resume_id}/analyze")
async def analyze_resume(resume_id: str):
    resume = await resumes_collection.find_one({"id": resume_id})
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    resume_obj = Resume(**resume)
    
    # Prepare resume text for analysis
    resume_text = ""
    for section in resume_obj.sections:
        resume_text += f"\n{section.type.upper()}:\n{json.dumps(section.content, indent=2)}\n"
    
    chat = await get_ai_chat()
    
    # AI Analysis prompt
    analysis_prompt = f"""
    Please analyze this resume and provide comprehensive feedback:
    
    {resume_text}
    
    Please provide:
    1. Overall assessment and ATS score (0-100)
    2. Grammar and formatting suggestions
    3. Keyword optimization recommendations
    4. Content improvement suggestions
    5. ATS compatibility issues
    6. Industry-specific recommendations
    
    Format your response as JSON with the following structure:
    {{
        "ats_score": integer,
        "overall_assessment": "string",
        "grammar_feedback": ["array of suggestions"],
        "keyword_suggestions": ["array of keywords to add"],
        "content_improvements": ["array of content suggestions"],
        "ats_issues": ["array of ATS compatibility issues"],
        "industry_recommendations": ["array of industry-specific tips"]
    }}
    """
    
    user_message = UserMessage(text=analysis_prompt)
    response = await chat.send_message(user_message)
    
    try:
        # Try to parse AI response as JSON
        ai_feedback = json.loads(response)
    except:
        # Fallback if JSON parsing fails
        ai_feedback = {
            "ats_score": 75,
            "overall_assessment": response,
            "grammar_feedback": [],
            "keyword_suggestions": [],
            "content_improvements": [],
            "ats_issues": [],
            "industry_recommendations": []
        }
    
    # Update resume with AI feedback
    await resumes_collection.update_one(
        {"id": resume_id},
        {
            "$set": {
                "ai_feedback": ai_feedback,
                "ats_score": ai_feedback.get("ats_score", 75),
                "updated_at": datetime.now()
            }
        }
    )
    
    return ai_feedback

# Skill Gap Analysis
@app.post("/api/skill-gap-analysis")
async def analyze_skill_gap(user_id: str, target_role: str):
    user = await users_collection.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_obj = User(**user)
    user_skills = user_obj.skills
    
    chat = await get_ai_chat()
    
    # Get required skills for the target role
    skills_prompt = f"""
    For the job role "{target_role}", provide the top 15-20 most important technical and soft skills required.
    
    Format your response as JSON:
    {{
        "required_skills": ["skill1", "skill2", ...],
        "nice_to_have_skills": ["skill1", "skill2", ...],
        "learning_recommendations": ["specific course/resource recommendations"]
    }}
    """
    
    user_message = UserMessage(text=skills_prompt)
    response = await chat.send_message(user_message)
    
    try:
        skills_data = json.loads(response)
        required_skills = skills_data.get("required_skills", [])
    except:
        # Fallback skills data
        required_skills = ["Communication", "Problem Solving", "Leadership", "Technical Skills"]
    
    # Calculate missing skills
    user_skills_lower = [skill.lower() for skill in user_skills]
    required_skills_lower = [skill.lower() for skill in required_skills]
    
    missing_skills = []
    matched_skills = []
    
    for req_skill in required_skills:
        if req_skill.lower() not in user_skills_lower:
            missing_skills.append(req_skill)
        else:
            matched_skills.append(req_skill)
    
    skill_match_percentage = (len(matched_skills) / len(required_skills)) * 100 if required_skills else 0
    
    # Get learning recommendations
    recommendations_prompt = f"""
    A user with skills: {', '.join(user_skills)}
    wants to become a {target_role} but is missing these skills: {', '.join(missing_skills)}
    
    Provide 5-7 specific learning recommendations including courses, certifications, or resources.
    Format as a simple JSON array: ["recommendation1", "recommendation2", ...]
    """
    
    user_message = UserMessage(text=recommendations_prompt)
    response = await chat.send_message(user_message)
    
    try:
        recommendations = json.loads(response)
    except:
        recommendations = [
            f"Take online courses in {missing_skills[0] if missing_skills else 'relevant skills'}",
            "Build practical projects to demonstrate skills",
            "Seek mentorship from industry professionals"
        ]
    
    analysis = SkillGapAnalysis(
        user_id=user_id,
        target_role=target_role,
        user_skills=user_skills,
        required_skills=required_skills,
        missing_skills=missing_skills,
        skill_match_percentage=skill_match_percentage,
        recommendations=recommendations
    )
    
    return analysis

# Resume PDF Export
@app.get("/api/resumes/{resume_id}/pdf")
async def export_resume_pdf(resume_id: str):
    resume = await resumes_collection.find_one({"id": resume_id})
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    resume_obj = Resume(**resume)
    
    # Create temporary PDF file
    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
    doc = SimpleDocTemplate(temp_file.name, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []
    
    # Title
    title_style = ParagraphStyle('CustomTitle', parent=styles['Heading1'], alignment=1)
    story.append(Paragraph(resume_obj.title, title_style))
    story.append(Spacer(1, 0.2*inch))
    
    # Sections
    for section in resume_obj.sections:
        section_style = styles['Heading2']
        story.append(Paragraph(section.type.title(), section_style))
        
        content_text = json.dumps(section.content, indent=2).replace('"', '').replace('{', '').replace('}', '')
        content_style = styles['Normal']
        story.append(Paragraph(content_text, content_style))
        story.append(Spacer(1, 0.1*inch))
    
    doc.build(story)
    temp_file.close()
    
    return FileResponse(
        path=temp_file.name,
        filename=f"{resume_obj.title}.pdf",
        media_type="application/pdf"
    )

# Mock Interview
@app.post("/api/mock-interviews")
async def create_mock_interview(user_id: str, job_role: str):
    chat = await get_ai_chat()
    
    # Generate interview questions
    questions_prompt = f"""
    Generate 5 common interview questions for a {job_role} position.
    Include a mix of behavioral, technical, and situational questions.
    
    Format as JSON array: ["question1", "question2", ...]
    """
    
    user_message = UserMessage(text=questions_prompt)
    response = await chat.send_message(user_message)
    
    try:
        questions = json.loads(response)
    except:
        questions = [
            f"Tell me about yourself and why you're interested in {job_role}.",
            "Describe a challenging project you've worked on.",
            "How do you handle tight deadlines?",
            "What are your biggest strengths and weaknesses?",
            f"Where do you see yourself in 5 years in {job_role}?"
        ]
    
    interview = MockInterview(
        user_id=user_id,
        job_role=job_role,
        questions=questions,
        user_responses=[],
        ai_feedback={},
        overall_score=0.0
    )
    
    interview_dict = interview.model_dump()
    await mock_interviews_collection.insert_one(interview_dict)
    
    return interview

@app.put("/api/mock-interviews/{interview_id}/submit")
async def submit_interview_responses(interview_id: str, responses: List[str]):
    interview = await mock_interviews_collection.find_one({"id": interview_id})
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    interview_obj = MockInterview(**interview)
    
    chat = await get_ai_chat()
    
    # Analyze responses
    analysis_prompt = f"""
    Analyze these interview responses for a {interview_obj.job_role} position:
    
    Questions and Responses:
    """
    
    for i, (question, response) in enumerate(zip(interview_obj.questions, responses)):
        analysis_prompt += f"\nQ{i+1}: {question}\nA{i+1}: {response}\n"
    
    analysis_prompt += """
    
    Provide detailed feedback as JSON:
    {
        "overall_score": float (0-100),
        "individual_scores": [float, float, ...],
        "strengths": ["strength1", "strength2"],
        "areas_for_improvement": ["area1", "area2"],
        "specific_feedback": ["feedback for each response"],
        "recommendations": ["recommendation1", "recommendation2"]
    }
    """
    
    user_message = UserMessage(text=analysis_prompt)
    ai_response = await chat.send_message(user_message)
    
    try:
        feedback = json.loads(ai_response)
    except:
        feedback = {
            "overall_score": 75.0,
            "individual_scores": [75.0] * len(responses),
            "strengths": ["Good communication", "Relevant experience"],
            "areas_for_improvement": ["Provide more specific examples", "Show more enthusiasm"],
            "specific_feedback": ["Good response"] * len(responses),
            "recommendations": ["Practice behavioral questions", "Prepare more examples"]
        }
    
    # Update interview
    await mock_interviews_collection.update_one(
        {"id": interview_id},
        {
            "$set": {
                "user_responses": responses,
                "ai_feedback": feedback,
                "overall_score": feedback.get("overall_score", 75.0)
            }
        }
    )
    
    return feedback

# Aptitude Tests
@app.get("/api/aptitude-tests")
async def get_aptitude_questions(category: str = "logical", difficulty: str = "medium", count: int = 10):
    # Generate aptitude questions using AI
    chat = await get_ai_chat()
    
    prompt = f"""
    Generate {count} {difficulty} level {category} reasoning questions for aptitude testing.
    
    For each question, provide:
    - Question text
    - 4 multiple choice options (A, B, C, D)
    - Correct answer index (0-3)
    - Detailed explanation
    
    Format as JSON array:
    [
        {{
            "question": "question text",
            "options": ["A. option1", "B. option2", "C. option3", "D. option4"],
            "correct_answer": 2,
            "explanation": "detailed explanation"
        }}
    ]
    """
    
    user_message = UserMessage(text=prompt)
    response = await chat.send_message(user_message)
    
    try:
        questions_data = json.loads(response)
        questions = []
        
        for q_data in questions_data:
            question = AptitudeQuestion(
                category=category,
                question=q_data["question"],
                options=q_data["options"],
                correct_answer=q_data["correct_answer"],
                explanation=q_data["explanation"],
                difficulty=difficulty
            )
            questions.append(question)
            
        return questions
    except:
        # Fallback questions
        return [{
            "id": str(uuid.uuid4()),
            "category": category,
            "question": f"Sample {category} question",
            "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
            "correct_answer": 0,
            "explanation": "This is a sample explanation.",
            "difficulty": difficulty
        }]

# Job Recommendations (Mock data for now)
@app.get("/api/jobs/recommendations")
async def get_job_recommendations(user_id: str):
    user = await users_collection.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Mock job data - In production, this would integrate with real job APIs
    mock_jobs = [
        Job(
            title="Frontend Developer",
            company="Tech Corp",
            description="Build modern web applications using React and JavaScript",
            required_skills=["React", "JavaScript", "CSS", "HTML"],
            location="San Francisco, CA",
            job_type="Full-time",
            salary_range="$80k - $120k",
            url="https://example.com/job1"
        ),
        Job(
            title="Data Analyst",
            company="Data Solutions Inc",
            description="Analyze large datasets and create insights for business decisions",
            required_skills=["Python", "SQL", "Excel", "Tableau"],
            location="New York, NY",
            job_type="Full-time",
            salary_range="$70k - $100k",
            url="https://example.com/job2"
        ),
        Job(
            title="UX Designer",
            company="Design Studio",
            description="Create user-centered designs for mobile and web applications",
            required_skills=["Figma", "User Research", "Prototyping", "Design Systems"],
            location="Austin, TX",
            job_type="Full-time",
            salary_range="$75k - $110k",
            url="https://example.com/job3"
        )
    ]
    
    return mock_jobs

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)