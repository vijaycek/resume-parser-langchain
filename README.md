# Resume Parser - LangChain/LangGraph API Project

A RESTful API for parsing resumes using LangChain and LangGraph with Node.js. Supports multiple file formats including PDF, DOCX, and TXT.

## Features

- **RESTful API**: Express.js server with upload and parse endpoints
- **Multi-format Support**: PDF, DOCX, DOC, TXT, and MD files
- **File Upload**: Multer-based file upload with validation
- **Structured Resume Parsing**: Extracts information into structured JSON format
- **LangGraph Workflow**: Uses LangGraph to create a multi-step parsing workflow
- **Multiple Extraction Steps**: 
  - Basic information (name, email, phone, location, summary)
  - Work experience
  - Education
  - Skills (technical, soft, languages, certifications)

## Prerequisites

- Node.js (v18 or higher)
- OpenAI API key (or compatible LLM provider)

## Installation

1. Navigate to the project directory:
```bash
cd resume-parser-langchain
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` and add your OpenAI API key:
```
OPENAI_API_KEY=your_openai_api_key_here
PORT=3000  # Optional, defaults to 3000
```

## Usage

### Start the API Server

```bash
npm run server
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

**Test Page**: Once the server is running, visit `http://localhost:3000` in your browser to access a web-based test interface for uploading files and parsing text.

### CLI Mode (Parse local files)

```bash
npm start
```

This runs the CLI version that parses the `sample-resume.txt` file.

## API Endpoints

### 1. Upload and Parse Resume File

**POST** `/api/upload`

Upload a resume file (PDF, DOCX, TXT, etc.) and parse it.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Field name: `resume`
- Supported formats: `.pdf`, `.docx`, `.doc`, `.txt`, `.md`
- Max file size: 10MB

**Example using curl:**
```bash
curl -X POST http://localhost:3000/api/upload \
  -F "resume=@/path/to/resume.pdf"
```

**Example using JavaScript (fetch):**
```javascript
const formData = new FormData();
formData.append('resume', fileInput.files[0]);

const response = await fetch('http://localhost:3000/api/upload', {
  method: 'POST',
  body: formData
});

const result = await response.json();
console.log(result);
```

**Response:**
```json
{
  "success": true,
  "fileName": "resume.pdf",
  "fileType": ".pdf",
  "data": {
    "name": "John Doe",
    "email": "john.doe@email.com",
    "phone": "(555) 123-4567",
    "location": "San Francisco, CA",
    "summary": "...",
    "workExperience": [...],
    "education": [...],
    "skills": {...},
    "errors": []
  }
}
```

### 2. Parse Resume Text Directly

**POST** `/api/parse`

Parse resume text without uploading a file.

**Request:**
- Method: `POST`
- Content-Type: `application/json`
- Body: `{ "text": "resume text content here..." }`

**Example using curl:**
```bash
curl -X POST http://localhost:3000/api/parse \
  -H "Content-Type: application/json" \
  -d '{"text": "John Doe\nSoftware Engineer\n..."}'
```

**Example using JavaScript (fetch):**
```javascript
const response = await fetch('http://localhost:3000/api/parse', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    text: resumeText
  })
});

const result = await response.json();
console.log(result);
```

**Response:**
```json
{
  "success": true,
  "data": {
    "name": "John Doe",
    "email": "john.doe@email.com",
    ...
  }
}
```

### 3. Health Check

**GET** `/api/health`

Check API status and supported formats.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-11-01T15:30:00.000Z",
  "supportedFormats": [".pdf", ".docx", ".doc", ".txt", ".md"]
}
```

### 4. API Information

**GET** `/`

Get API information and available endpoints.

## Project Structure

```
resume-parser-langchain/
├── src/
│   ├── index.js           # CLI entry point
│   ├── server.js          # Express API server
│   ├── resumeParser.js    # Resume parser implementation with LangGraph
│   └── utils/
│       ├── fileExtractor.js  # File format extraction utilities
│       └── test-api.js       # API testing utilities
├── uploads/               # Uploaded files directory (auto-created, git-ignored)
├── sample-resume.txt      # Sample resume for testing
├── package.json           # Dependencies and scripts
├── .env.example          # Environment variables template
└── README.md             # This file
```

## How It Works

1. **File Upload**: Files are uploaded via multipart/form-data and temporarily stored
2. **Text Extraction**: The appropriate extractor (PDF, DOCX, or text) extracts the resume text
3. **LangGraph Workflow**: The text is processed through a LangGraph workflow with multiple nodes:
   - **extractBasicInfo**: Extracts name, email, phone, location, and summary
   - **extractWorkExperience**: Extracts work history with companies, positions, dates
   - **extractEducation**: Extracts educational background
   - **extractSkills**: Extracts technical skills, soft skills, languages, and certifications
4. **Cleanup**: Uploaded files are automatically deleted after processing
5. **Response**: Structured JSON data is returned to the client

Each node uses **LangChain** to call an LLM (OpenAI GPT-4o-mini) with structured prompts to extract the relevant information.

## Output Format

The parser returns a JSON object with the following structure:

```json
{
  "name": "John Doe",
  "email": "john.doe@email.com",
  "phone": "(555) 123-4567",
  "location": "San Francisco, CA",
  "summary": "...",
  "workExperience": [
    {
      "company": "Tech Corp",
      "position": "Senior Software Engineer",
      "startDate": "June 2020",
      "endDate": "Present",
      "description": "..."
    }
  ],
  "education": [
    {
      "institution": "University of California, Berkeley",
      "degree": "Bachelor of Science in Computer Science",
      "field": "Computer Science",
      "graduationDate": "May 2016"
    }
  ],
  "skills": {
    "technical": ["JavaScript", "React", "Node.js"],
    "soft": ["Leadership", "Communication"],
    "languages": ["English", "Spanish"],
    "certifications": ["AWS Certified Solutions Architect"]
  },
  "errors": []
}
```

## Error Handling

The API returns appropriate HTTP status codes:
- `200` - Success
- `400` - Bad Request (invalid file, missing fields, etc.)
- `500` - Internal Server Error

Error responses include a descriptive message:
```json
{
  "error": "Error description",
  "message": "Detailed error message"
}
```

## Supported File Formats

- **PDF** (`.pdf`) - Extracted using `pdf-parse`
- **DOCX/DOC** (`.docx`, `.doc`) - Extracted using `mammoth`
- **Text** (`.txt`, `.md`) - Direct text reading

## Customization

You can customize the parser by:

- Modifying the prompts in each extraction node (`src/resumeParser.js`)
- Adding new nodes to extract additional information
- Changing the LLM model or provider
- Adjusting the state schema
- Adding new file format extractors in `src/utils/fileExtractor.js`

## Dependencies

### Core
- `@langchain/core`: Core LangChain functionality
- `@langchain/langgraph`: LangGraph for workflow creation
- `@langchain/openai`: OpenAI LLM integration
- `@langchain/community`: Additional LangChain integrations

### API & File Handling
- `express`: Web server framework
- `multer`: File upload middleware
- `cors`: Cross-origin resource sharing
- `pdf-parse`: PDF text extraction
- `mammoth`: DOCX text extraction
- `dotenv`: Environment variable management

## Testing

Test the API endpoints using curl, Postman, or any HTTP client:

```bash
# Health check
curl http://localhost:3000/api/health

# Parse text
curl -X POST http://localhost:3000/api/parse \
  -H "Content-Type: application/json" \
  -d '{"text": "John Doe\nSoftware Engineer"}'

# Upload file
curl -X POST http://localhost:3000/api/upload \
  -F "resume=@sample-resume.txt"
```

## License

MIT
