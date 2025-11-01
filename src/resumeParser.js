import { ChatOpenAI } from '@langchain/openai';
import { StateGraph, END, Annotation } from '@langchain/langgraph';
import { readFile } from 'fs/promises';
import { PromptTemplate } from '@langchain/core/prompts';

/**
 * Resume Parser using LangChain and LangGraph
 * Extracts structured information from resume text
 */
export class ResumeParser {
  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }
    
    // Initialize the LLM
    this.llm = new ChatOpenAI({
      model: 'gpt-4o-mini',
      temperature: 0,
    });
  }

  /**
   * Create the LangGraph workflow
   */
  createGraph() {
    // Define the state schema using Annotation
    const StateAnnotation = Annotation.Root({
      resumeText: Annotation,
      parsedData: Annotation,
      errors: Annotation,
    });
    
    // Define workflow nodes
    const workflow = new StateGraph(StateAnnotation);
    
    // Node 1: Extract basic information
    workflow.addNode('extractBasicInfo', this.extractBasicInfo.bind(this));
    
    // Node 2: Extract work experience
    workflow.addNode('extractWorkExperience', this.extractWorkExperience.bind(this));
    
    // Node 3: Extract education
    workflow.addNode('extractEducation', this.extractEducation.bind(this));
    
    // Node 4: Extract skills
    workflow.addNode('extractSkills', this.extractSkills.bind(this));
    
    // Define the workflow edges (entry point is the first node)
    workflow.addEdge("__start__", 'extractBasicInfo');
    workflow.addEdge('extractBasicInfo', 'extractWorkExperience');
    workflow.addEdge('extractWorkExperience', 'extractEducation');
    workflow.addEdge('extractEducation', 'extractSkills');
    workflow.addEdge('extractSkills', END);
    
    return workflow.compile();
  }

  /**
   * Extract basic information (name, email, phone, etc.)
   */
  async extractBasicInfo(state) {
    const prompt = PromptTemplate.fromTemplate(`
Extract basic information from the following resume text.
Return a JSON object with: name, email, phone, location, summary.

Resume text:
{resumeText}

Return only valid JSON, no additional text.
    `);

    try {
      const chain = prompt.pipe(this.llm);
      const response = await chain.invoke({
        resumeText: state.resumeText,
      });

      const basicInfo = this.parseJSONResponse(response.content);
      
      return {
        ...state,
        parsedData: {
          ...state.parsedData,
          ...basicInfo,
        },
      };
    } catch (error) {
      const errorMessage = `Basic info extraction failed: ${error.message}`;
      console.error('❌ [Resume Parser]', errorMessage);
      console.error('   Error details:', error);
      return {
        ...state,
        errors: [...state.errors, errorMessage],
      };
    }
  }

  /**
   * Extract work experience
   */
  async extractWorkExperience(state) {
    const prompt = PromptTemplate.fromTemplate(`
Extract work experience from the following resume text.
Return a JSON array of objects, each with: company, position, startDate, endDate, description.

Resume text:
{resumeText}

Return only valid JSON array, no additional text.
    `);

    try {
      const chain = prompt.pipe(this.llm);
      const response = await chain.invoke({
        resumeText: state.resumeText,
      });

      const workExperience = this.parseJSONResponse(response.content);
      
      return {
        ...state,
        parsedData: {
          ...state.parsedData,
          workExperience: Array.isArray(workExperience) ? workExperience : [],
        },
      };
    } catch (error) {
      const errorMessage = `Work experience extraction failed: ${error.message}`;
      console.error('❌ [Resume Parser]', errorMessage);
      console.error('   Error details:', error);
      return {
        ...state,
        errors: [...state.errors, errorMessage],
      };
    }
  }

  /**
   * Extract education information
   */
  async extractEducation(state) {
    const prompt = PromptTemplate.fromTemplate(`
Extract education information from the following resume text.
Return a JSON array of objects, each with: institution, degree, field, graduationDate.

Resume text:
{resumeText}

Return only valid JSON array, no additional text.
    `);

    try {
      const chain = prompt.pipe(this.llm);
      const response = await chain.invoke({
        resumeText: state.resumeText,
      });

      const education = this.parseJSONResponse(response.content);
      
      return {
        ...state,
        parsedData: {
          ...state.parsedData,
          education: Array.isArray(education) ? education : [],
        },
      };
    } catch (error) {
      const errorMessage = `Education extraction failed: ${error.message}`;
      console.error('❌ [Resume Parser]', errorMessage);
      console.error('   Error details:', error);
      return {
        ...state,
        errors: [...state.errors, errorMessage],
      };
    }
  }

  /**
   * Extract skills
   */
  async extractSkills(state) {
    const prompt = PromptTemplate.fromTemplate(`
Extract skills from the following resume text.
Return a JSON object with: technical (array), soft (array), languages (array), certifications (array).

Resume text:
{resumeText}

Return only valid JSON, no additional text.
    `);

    try {
      const chain = prompt.pipe(this.llm);
      const response = await chain.invoke({
        resumeText: state.resumeText,
      });

      const skills = this.parseJSONResponse(response.content);
      
      return {
        ...state,
        parsedData: {
          ...state.parsedData,
          skills: skills || {},
        },
      };
    } catch (error) {
      const errorMessage = `Skills extraction failed: ${error.message}`;
      console.error('❌ [Resume Parser]', errorMessage);
      console.error('   Error details:', error);
      return {
        ...state,
        errors: [...state.errors, errorMessage],
      };
    }
  }

  /**
   * Parse JSON response from LLM, handling markdown code blocks
   */
  parseJSONResponse(content) {
    try {
      // Try direct JSON parse first
      return JSON.parse(content);
    } catch {
      // Try to extract JSON from markdown code blocks
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[1]);
      }
      // Try to find JSON object/array in the text
      const jsonObjectMatch = content.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      if (jsonObjectMatch) {
        return JSON.parse(jsonObjectMatch[0]);
      }
      throw new Error('Could not parse JSON from response');
    }
  }

  /**
   * Parse resume text
   * @param {string} resumeText - The resume text content
   * @returns {Promise<Object>} - Parsed resume data
   */
  async parseResumeText(resumeText) {
    try {
      if (!resumeText || resumeText.trim().length === 0) {
        throw new Error('Resume text cannot be empty');
      }
      
      console.log('📄 [Resume Parser] Starting resume parsing...');
      console.log(`   Resume text length: ${resumeText.trim().length} characters`);
      
      // Initialize state
      const initialState = {
        resumeText: resumeText.trim(),
        parsedData: {},
        errors: [],
      };
      
      // Create and run the graph
      const graph = this.createGraph();
      const finalState = await graph.invoke(initialState);
      
      // Log summary
      const errorCount = finalState.errors.length;
      if (errorCount > 0) {
        console.warn(`⚠️  [Resume Parser] Parsing completed with ${errorCount} error(s)`);
        console.warn(`   Errors: ${errorCount} extraction step(s) failed`);
      } else {
        console.log('✅ [Resume Parser] Parsing completed successfully');
      }
      
      // Return parsed data with any errors
      return {
        ...finalState.parsedData,
        errors: finalState.errors,
      };
    } catch (error) {
      console.error('❌ [Resume Parser] Fatal error during parsing:', error.message);
      throw new Error(`Failed to parse resume: ${error.message}`);
    }
  }

  /**
   * Main method to parse a resume file (backward compatibility)
   * @param {string} filePath - Path to the resume file
   * @returns {Promise<Object>} - Parsed resume data
   */
  async parseResume(filePath) {
    try {
      // Read the resume file
      const resumeText = await readFile(filePath, 'utf-8');
      return await this.parseResumeText(resumeText);
    } catch (error) {
      throw new Error(`Failed to parse resume file: ${error.message}`);
    }
  }
}

