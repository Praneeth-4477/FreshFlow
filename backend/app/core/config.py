from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "FreshFlow AI"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api/v1"
    DATABASE_URL: str = "sqlite:///./freshflow.db"
    FRONTEND_URL: str = "http://localhost:3000"
    LLM_PROVIDER: str = "none"
    LLM_API_KEY: str = ""
    DEMO_MODE: bool = True
    AUTO_EXEC_LIMIT_INR: float = 25000.0
    STOCKOUT_ALERT_THRESHOLD: float = 85.0
    
    # Email / Resend settings
    RESEND_API_KEY: str = ""
    ALERT_EMAIL_ID: str = ""
    ALERT_EMAIL_SENDER: str = "onboarding@resend.dev"

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
