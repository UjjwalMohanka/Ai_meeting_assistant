import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import TabContent from "./tab-content";
import type { Meeting, MeetingSummary, ActionItem, TranscriptSegment } from "@shared/schema";

interface MeetingResultsProps {
  meeting: Meeting;
  onRefetch: () => void;
}

export default function MeetingResults({ meeting, onRefetch }: MeetingResultsProps) {
  const [activeTab, setActiveTab] = useState("summary");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const summary = meeting.summary as MeetingSummary;
  const actionItems = meeting.actionItems as ActionItem[];
  const insights = meeting.insights as any;
  const transcriptSegments = insights?.transcriptSegments as TranscriptSegment[] || [];

  const toggleActionItemMutation = useMutation({
    mutationFn: async ({ actionId, isCompleted }: { actionId: string; isCompleted: boolean }) => {
      await apiRequest("PATCH", `/api/meetings/${meeting.id}/action-items/${actionId}`, { isCompleted });
    },
    onSuccess: () => {
      onRefetch();
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update action item",
        variant: "destructive",
      });
    },
  });

  const handleToggleActionItem = (actionId: string, currentStatus: boolean) => {
    toggleActionItemMutation.mutate({ actionId, isCompleted: !currentStatus });
  };

  const handleExportPDF = () => {
    toast({
      title: "Export Started",
      description: "Your PDF export is being generated...",
    });
  };

  const handleShare = () => {
    toast({
      title: "Link Copied",
      description: "Meeting results link copied to clipboard.",
    });
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(date));
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes} minutes`;
  };

  return (
    <div className="fade-in">
      {/* Meeting Info Header */}
      <div className="bg-card rounded-xl border border-border p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="meeting-title">
              {meeting.title}
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span data-testid="meeting-duration">
                <i className="fas fa-clock mr-2"></i>
                {formatDuration(meeting.duration)}
              </span>
              <span data-testid="participant-count">
                <i className="fas fa-users mr-2"></i>
                {meeting.participantCount} participants
              </span>
              <span data-testid="meeting-date">
                <i className="fas fa-calendar mr-2"></i>
                {formatDate(meeting.uploadedAt)}
              </span>
            </div>
          </div>
          <div className="flex space-x-2 mt-4 sm:mt-0">
            <Button
              onClick={handleExportPDF}
              className="bg-accent hover:bg-accent/90 text-accent-foreground"
              data-testid="button-export-pdf"
            >
              <i className="fas fa-download mr-2"></i>
              Export PDF
            </Button>
            <Button
              onClick={handleShare}
              variant="secondary"
              data-testid="button-share"
            >
              <i className="fas fa-share mr-2"></i>
              Share
            </Button>
          </div>
        </div>
      </div>

      {/* Tabbed Content */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        {/* Tab Headers */}
        <div className="border-b border-border">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'summary', label: 'Summary' },
              { id: 'action-items', label: 'Action Items' },
              { id: 'transcript', label: 'Full Transcript' },
              { id: 'insights', label: 'Key Insights' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
                data-testid={`tab-${tab.id}`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <TabContent
          activeTab={activeTab}
          summary={summary}
          actionItems={actionItems}
          transcriptSegments={transcriptSegments}
          insights={insights}
          onToggleActionItem={handleToggleActionItem}
        />
      </div>
    </div>
  );
}
