import { useEffect, useState } from "react";
import type { Meeting } from "@shared/schema";

interface ProcessingIndicatorProps {
  meeting: Meeting;
  onComplete: () => void;
}

export default function ProcessingIndicator({ meeting, onComplete }: ProcessingIndicatorProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (meeting.isProcessed) {
      setProgress(100);
      setTimeout(onComplete, 1000);
      return;
    }

    // Calculate progress based on status
    let targetProgress = 0;
    switch (meeting.processingStatus) {
      case 'pending':
        targetProgress = 15;
        break;
      case 'transcribing':
        targetProgress = 50;
        break;
      case 'analyzing':
        targetProgress = 85;
        break;
      case 'completed':
        targetProgress = 100;
        break;
      default:
        targetProgress = 0;
    }

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= targetProgress) return prev;
        return Math.min(prev + 1, targetProgress);
      });
    }, 100);

    return () => clearInterval(timer);
  }, [meeting.processingStatus, meeting.isProcessed, onComplete]);

  const getStepStatus = (step: string) => {
    const stepOrder = ['uploaded', 'transcribing', 'analyzing', 'generating'];
    const currentIndex = stepOrder.indexOf(meeting.processingStatus);
    const stepIndex = stepOrder.indexOf(step);
    
    if (stepIndex < currentIndex || meeting.isProcessed) return 'completed';
    if (stepIndex === currentIndex) return 'processing';
    return 'pending';
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return 'fas fa-check';
      case 'processing':
        return 'fas fa-spinner fa-spin';
      default:
        return 'fas fa-circle';
    }
  };

  const getStepColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-accent text-white';
      case 'processing':
        return 'bg-primary text-white';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="mb-8">
      <div className="bg-card rounded-xl border border-border p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-cog fa-spin text-2xl text-primary"></i>
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">Processing Your Meeting</h3>
          <p className="text-muted-foreground">This may take a few minutes depending on file size</p>
        </div>
        
        <div className="max-w-md mx-auto">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Progress</span>
            <span data-testid="processing-progress">{progress}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2 mb-6">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
              data-testid="progress-bar"
            />
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getStepColor(getStepStatus('uploaded'))}`}>
                <i className={`${getStepIcon(getStepStatus('uploaded'))} text-xs`}></i>
              </div>
              <span className="text-foreground">File uploaded successfully</span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getStepColor(getStepStatus('transcribing'))}`}>
                <i className={`${getStepIcon(getStepStatus('transcribing'))} text-xs`}></i>
              </div>
              <span className={getStepStatus('transcribing') === 'pending' ? 'text-muted-foreground' : 'text-foreground'}>
                Converting speech to text...
              </span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getStepColor(getStepStatus('analyzing'))}`}>
                <i className={`${getStepIcon(getStepStatus('analyzing'))} text-xs`}></i>
              </div>
              <span className={getStepStatus('analyzing') === 'pending' ? 'text-muted-foreground' : 'text-foreground'}>
                Analyzing content with AI
              </span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getStepColor(getStepStatus('generating'))}`}>
                <i className={`${getStepIcon(getStepStatus('generating'))} text-xs`}></i>
              </div>
              <span className={getStepStatus('generating') === 'pending' ? 'text-muted-foreground' : 'text-foreground'}>
                Generating summary and action items
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
