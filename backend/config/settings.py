import os
from pathlib import Path
from datetime import timedelta
from dotenv import load_dotenv

# Load environment variables from Project-Firdous/.env when running locally.
# In production (Docker/server), these come from the container's environment instead.
load_dotenv(Path(__file__).resolve().parent.parent.parent / '.env')

# BASE_DIR points to the `backend/` folder — used to build paths to other folders
BASE_DIR = Path(__file__).resolve().parent.parent

# ─────────────────────────────────────────────
# SECURITY
# ─────────────────────────────────────────────

# Secret key used by Django for cryptographic signing (cookies, sessions, tokens).
# NEVER commit the real key to git — always read from environment.
SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY', 'django-insecure-dev-key-change-me')

# DEBUG=True shows detailed error pages. Must be False in production.
DEBUG = os.environ.get('DJANGO_DEBUG', 'True').lower() in ('true', '1', 'yes')

# Which hostnames Django will accept requests from.
# In production set this to your domain, e.g. 'firdoushotel.com'
ALLOWED_HOSTS = os.environ.get('DJANGO_ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',')

# ─────────────────────────────────────────────
# INSTALLED APPS
# ─────────────────────────────────────────────

INSTALLED_APPS = [
    # Django built-ins
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Third-party packages
    'rest_framework',       # Django REST Framework — builds our JSON API
    'corsheaders',          # Allows React frontend (port 3000) to call this API

    # Our apps
    'accounts',             # Custom user model, staff, notifications, audit logs
    'hotel',                # Rooms, bookings, payments, gallery, offers, contact
    'payments',             # Coupons and guest reviews
]

# ─────────────────────────────────────────────
# MIDDLEWARE
# ─────────────────────────────────────────────

MIDDLEWARE = [
    # CorsMiddleware MUST be first so it adds CORS headers before any other processing
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'

# ─────────────────────────────────────────────
# DATABASE — PostgreSQL
# ─────────────────────────────────────────────

# All values read from .env so the same code works locally and in Docker.
# Docker container exposes PostgreSQL on port 5432 of localhost.
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.environ.get('POSTGRES_DB', 'fd_db'),
        'USER': os.environ.get('POSTGRES_USER', 'zain'),
        'PASSWORD': os.environ.get('POSTGRES_PASSWORD', 'root@786'),
        'HOST': os.environ.get('POSTGRES_HOST', 'localhost'),
        'PORT': os.environ.get('POSTGRES_PORT', '5432'),
    }
}

# ─────────────────────────────────────────────
# AUTHENTICATION
# ─────────────────────────────────────────────

# Tell Django to use our custom User model instead of the built-in one
AUTH_USER_MODEL = 'accounts.User'

# Password rules — minimum 8 characters
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
     'OPTIONS': {'min_length': 8}},
]

# ─────────────────────────────────────────────
# DJANGO REST FRAMEWORK
# ─────────────────────────────────────────────

REST_FRAMEWORK = {
    # Every request must include a valid JWT Bearer token (except AllowAny views)
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    # Default: any request is allowed. Individual views tighten this with
    # IsAuthenticated, IsSuperAdmin, etc.
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.AllowAny',
    ),
    # List responses are paginated at 50 items per page
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 50,
}

# ─────────────────────────────────────────────
# JWT TOKENS (SimpleJWT)
# ─────────────────────────────────────────────

SIMPLE_JWT = {
    # Access token expires after 12 hours — short-lived for security
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=12),
    # Refresh token lasts 7 days — used to get a new access token silently
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    # Issue a new refresh token every time one is used (rolling refresh)
    'ROTATE_REFRESH_TOKENS': True,
    # Frontend sends: Authorization: Bearer <token>
    'AUTH_HEADER_TYPES': ('Bearer',),
}

# ─────────────────────────────────────────────
# CORS (Cross-Origin Resource Sharing)
# ─────────────────────────────────────────────

# In development (DEBUG=True), allow all origins so any local port works
CORS_ALLOW_ALL_ORIGINS = DEBUG

# In production, only the React frontend is allowed to call this API
CORS_ALLOWED_ORIGINS = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
]

# ─────────────────────────────────────────────
# LOCALISATION
# ─────────────────────────────────────────────

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'Asia/Kolkata'  # IST — all DateTimeFields store and display in this timezone
USE_I18N = True
USE_TZ = True               # Store datetimes as UTC internally, display as IST

# ─────────────────────────────────────────────
# STATIC FILES (CSS, JS, Admin UI assets)
# ─────────────────────────────────────────────

STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'  # `collectstatic` copies files here for production

# ─────────────────────────────────────────────
# MEDIA FILES (User-uploaded images)
# ─────────────────────────────────────────────

# URL prefix browsers use to request uploaded files, e.g. /media/gallery/room.jpg
MEDIA_URL = '/media/'
# Actual folder on disk where Django saves uploaded files (backend/media/)
MEDIA_ROOT = BASE_DIR / 'media'

# ─────────────────────────────────────────────
# MISC
# ─────────────────────────────────────────────

# Use BigAutoField for auto-generated integer PKs (our models use UUIDs, but
# Django's internal tables like sessions still need this)
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
