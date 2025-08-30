import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMeetingSchema, updateMeetingSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import { transcribeAudio, analyzeMeetingContent } from "./services/openai";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.mp3', '.wav', '.m4a'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only MP3, WAV, and M4A files are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all meetings
  app.get("/api/meetings", async (req, res) => {
    try {
      const meetings = await storage.getMeetings();
      res.json(meetings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch meetings" });
    }
  });

  // Get specific meeting
  app.get("/api/meetings/:id", async (req, res) => {
    try {
      const meeting = await storage.getMeeting(req.params.id);
      if (!meeting) {
        return res.status(404).json({ message: "Meeting not found" });
      }
      res.json(meeting);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch meeting" });
    }
  });

  // Upload audio file and create meeting
  app.post("/api/meetings/upload", upload.single('audio'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No audio file uploaded" });
      }

      const { title, participantCount } = req.body;
      
      if (!title || !participantCount) {
        return res.status(400).json({ message: "Title and participant count are required" });
      }

      // Create meeting record
      const meeting = await storage.createMeeting({
        title,
        participantCount: parseInt(participantCount),
        duration: 0, // Will be updated after transcription
        audioFilePath: req.file.path,
      });

      res.json({ meetingId: meeting.id, message: "File uploaded successfully" });

      // Process audio in background
      processAudioFile(meeting.id, req.file.path);
    } catch (error) {
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // Get processing status
  app.get("/api/meetings/:id/status", async (req, res) => {
    try {
      const meeting = await storage.getMeeting(req.params.id);
      if (!meeting) {
        return res.status(404).json({ message: "Meeting not found" });
      }
      
      res.json({
        status: meeting.processingStatus,
        isProcessed: meeting.isProcessed
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get processing status" });
    }
  });

  // Update action item completion status
  app.patch("/api/meetings/:id/action-items/:actionId", async (req, res) => {
    try {
      const meeting = await storage.getMeeting(req.params.id);
      if (!meeting) {
        return res.status(404).json({ message: "Meeting not found" });
      }

      const { isCompleted } = req.body;
      const actionItems = meeting.actionItems as any[] || [];
      const actionIndex = actionItems.findIndex(item => item.id === req.params.actionId);
      
      if (actionIndex === -1) {
        return res.status(404).json({ message: "Action item not found" });
      }

      actionItems[actionIndex].isCompleted = isCompleted;
      
      await storage.updateMeeting(req.params.id, { actionItems });
      res.json({ message: "Action item updated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update action item" });
    }
  });

  // Delete meeting
  app.delete("/api/meetings/:id", async (req, res) => {
    try {
      const meeting = await storage.getMeeting(req.params.id);
      if (!meeting) {
        return res.status(404).json({ message: "Meeting not found" });
      }

      // Delete audio file
      if (fs.existsSync(meeting.audioFilePath)) {
        fs.unlinkSync(meeting.audioFilePath);
      }

      await storage.deleteMeeting(req.params.id);
      res.json({ message: "Meeting deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete meeting" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Background processing function
async function processAudioFile(meetingId: string, audioFilePath: string) {
  try {
    // Update status to transcribing
    await storage.updateMeeting(meetingId, { processingStatus: "transcribing" });

    // Transcribe audio
    const { text: transcription, duration } = await transcribeAudio(audioFilePath);
    
    await storage.updateMeeting(meetingId, { 
      transcription, 
      duration,
      processingStatus: "analyzing" 
    });

    // Analyze content
    const { summary, actionItems, transcriptSegments } = await analyzeMeetingContent(transcription);

    // Update meeting with analysis results
    await storage.updateMeeting(meetingId, {
      summary,
      actionItems,
      keyPoints: summary.keyPoints,
      decisions: summary.decisions,
      insights: {
        transcriptSegments,
        sentimentScore: summary.sentimentScore,
        topics: summary.topics,
        speakingTime: summary.speakingTime,
        effectiveness: summary.effectiveness
      },
      isProcessed: true,
      processingStatus: "completed"
    });

    // Clean up audio file
    if (fs.existsSync(audioFilePath)) {
      fs.unlinkSync(audioFilePath);
    }
  } catch (error) {
    console.error(`Failed to process audio file for meeting ${meetingId}:`, error);
    await storage.updateMeeting(meetingId, { processingStatus: "failed" });
  }
}
