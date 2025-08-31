# AI-Powered Virtual Meeting Assistant

An intelligent web application that automatically transcribes meeting recordings, extracts key insights, and generates actionable summaries using advanced AI technology.

## Features

- **Audio Transcription**: Convert meeting recordings (MP3, WAV, M4A) to text using OpenAI Whisper
- **Smart Analysis**: Extract key discussion points, decisions, and action items automatically
- **Executive Summaries**: Generate comprehensive meeting summaries with AI-powered insights
- **Sentiment Analysis**: Analyze meeting tone and participant engagement
- **Action Item Tracking**: Automatically identify and organize follow-up tasks with assignees and due dates
- **Speaking Time Analytics**: Track participant contribution and engagement levels
- **Modern UI**: Clean, responsive interface built with React and Tailwind CSS
- **Real-time Processing**: Live updates on transcription and analysis progress

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **shadcn/ui** components built on Radix UI
- **TanStack Query** for server state management
- **Wouter** for lightweight routing

### Backend
- **Node.js** with Express.js
- **TypeScript** with ES modules
- **OpenAI GPT-5** for meeting analysis
- **OpenAI Whisper** for audio transcription
- **Multer** for file upload handling
- **Drizzle ORM** with PostgreSQL support

## Prerequisites

- Node.js 20 or higher
- OpenAI API key
- PostgreSQL database (optional - uses in-memory storage by default)

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/UjjwalMohanka/Ai_meeting_assistant.git
cd Ai_meeting_assistant
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory and add your OpenAI API key:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

### 4. Run the Application

```bash
npm run dev
```

The application will start on `http://localhost:5000`

## Usage

1. **Upload Meeting Recording**: Drag and drop or select an audio file (MP3, WAV, or M4A)
2. **Enter Meeting Details**: Provide a meeting title and participant count
3. **Processing**: Watch real-time progress as the AI transcribes and analyzes your meeting
4. **Review Results**: Explore the generated summary, action items, transcript, and insights
5. **Export & Share**: Download results as PDF or share with team members

## File Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Application pages
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utilities and configuration
├── server/                 # Express.js backend
│   ├── services/           # Business logic and AI integration
│   ├── routes.ts           # API route definitions
│   └── storage.ts          # Data storage interface
├── shared/                 # Shared types and schemas
└── uploads/                # Temporary file storage
```

## API Endpoints

- `GET /api/meetings` - Get all meetings
- `GET /api/meetings/:id` - Get specific meeting
- `POST /api/meetings/upload` - Upload audio file and create meeting
- `GET /api/meetings/:id/status` - Get processing status
- `PATCH /api/meetings/:id/action-items/:actionId` - Update action item status
- `DELETE /api/meetings/:id` - Delete meeting

## Features Overview

### Transcription
- Automatic speech-to-text conversion
- Support for multiple audio formats
- Speaker identification and timestamps

### AI Analysis
- **Executive Summary**: Comprehensive overview of meeting content
- **Key Points**: Important discussion topics categorized by priority
- **Decisions Made**: Clear list of decisions reached during the meeting
- **Action Items**: Automatically extracted tasks with assignees and due dates
- **Sentiment Analysis**: Overall meeting tone and engagement metrics

### Insights Dashboard
- **Speaking Time Distribution**: Visual breakdown of participant contribution
- **Meeting Effectiveness**: Metrics for agenda adherence, decision-making, and participation
- **Topic Analysis**: Identification of main discussion themes
- **Searchable Transcript**: Full meeting transcript with speaker identification

## Development

### Database Setup (Optional)

To use PostgreSQL instead of in-memory storage:

1. Set up a PostgreSQL database
2. Add `DATABASE_URL` to your environment variables
3. Run database migrations:

```bash
npm run db:migrate
```

### Building for Production

```bash
npm run build
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support or questions, please open an issue on GitHub or contact the development team.

---

Built with ❤️ for remote teams everywhere
