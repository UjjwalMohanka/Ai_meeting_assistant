import OpenAI from "openai";
import fs from "fs";
import type { MeetingSummary, ActionItem, TranscriptSegment } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function transcribeAudio(audioFilePath: string): Promise<{ text: string, duration: number }> {
  try {
    const audioReadStream = fs.createReadStream(audioFilePath);
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioReadStream,
      model: "whisper-1",
      response_format: "verbose_json",
      timestamp_granularities: ["segment"]
    });

    return {
      text: transcription.text,
      duration: transcription.duration || 0,
    };
  } catch (error: any) {
    throw new Error(`Failed to transcribe audio: ${error.message}`);
  }
}

export async function analyzeMeetingContent(transcription: string): Promise<{
  summary: MeetingSummary;
  actionItems: ActionItem[];
  transcriptSegments: TranscriptSegment[];
}> {
  try {
    // Generate meeting summary and insights
    const summaryResponse = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an expert meeting analyst. Analyze the meeting transcription and provide a comprehensive summary. Return a JSON object with the following structure:
          {
            "executiveSummary": "string - comprehensive executive summary",
            "keyPoints": [{"id": "string", "text": "string", "category": "primary|secondary|accent"}],
            "decisions": [{"id": "string", "text": "string"}],
            "sentimentScore": "number 0-100",
            "sentimentAnalysis": "string - brief sentiment description",
            "topics": [{"name": "string", "color": "primary|secondary|accent"}],
            "speakingTime": [{"name": "string", "initials": "string", "percentage": "number", "color": "primary|secondary|accent"}],
            "effectiveness": {"agendaAdherence": "number 0-100", "decisionMaking": "number 0-100", "participation": "number 0-100"}
          }`
        },
        {
          role: "user",
          content: `Please analyze this meeting transcription and provide insights:\n\n${transcription}`
        }
      ],
      response_format: { type: "json_object" },
    });

    // Generate action items
    const actionItemsResponse = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `Extract action items from the meeting transcription. Return a JSON object with an "actionItems" array containing objects with this structure:
          {
            "actionItems": [
              {
                "id": "string",
                "title": "string - clear action item title",
                "description": "string - detailed description",
                "assignee": "string - person assigned",
                "assigneeInitials": "string - 2-3 initials",
                "team": "string - team/department",
                "priority": "High Priority|Medium Priority|Low Priority",
                "dueDate": "string - estimated due date",
                "isCompleted": false
              }
            ]
          }`
        },
        {
          role: "user",
          content: `Extract action items from this meeting transcription:\n\n${transcription}`
        }
      ],
      response_format: { type: "json_object" },
    });

    // Generate transcript segments with speaker identification
    const transcriptResponse = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `Break down the meeting transcription into speaker segments. Try to identify different speakers and assign timestamps. Return a JSON object with a "segments" array:
          {
            "segments": [
              {
                "id": "string",
                "speaker": {"name": "string", "initials": "string", "color": "primary|secondary|accent"},
                "timestamp": "string - time format like '10:05 AM'",
                "text": "string - what the speaker said"
              }
            ]
          }`
        },
        {
          role: "user",
          content: `Break down this meeting transcription into speaker segments:\n\n${transcription}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const summaryData = JSON.parse(summaryResponse.choices[0].message.content || '{}');
    const actionItemsData = JSON.parse(actionItemsResponse.choices[0].message.content || '{}');
    const transcriptData = JSON.parse(transcriptResponse.choices[0].message.content || '{}');

    return {
      summary: summaryData,
      actionItems: actionItemsData.actionItems || [],
      transcriptSegments: transcriptData.segments || []
    };
  } catch (error: any) {
    throw new Error(`Failed to analyze meeting content: ${error.message}`);
  }
}
