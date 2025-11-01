import dotenv from 'dotenv';
import { ResumeParser } from './resumeParser.js';
import { FileExtractor } from './utils/fileExtractor.js';

dotenv.config();

async function main() {
  try {
    console.log('Starting Resume Parser (CLI Mode)...\n');
    
    const parser = new ResumeParser();
    
    // Parse sample resume
    const resumePath = './sample-resume.txt';
    console.log(`Reading resume from: ${resumePath}`);
    
    // Extract text (supports multiple formats now)
    const resumeText = await FileExtractor.extractText(resumePath);
    console.log(`Extracted ${resumeText.length} characters from resume\n`);
    
    // Parse the resume
    const parsedData = await parser.parseResumeText(resumeText);
    
    console.log('Parsed Resume Data:');
    console.log(JSON.stringify(parsedData, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();

