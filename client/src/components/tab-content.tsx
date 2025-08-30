import type { MeetingSummary, ActionItem, TranscriptSegment } from "@shared/schema";

interface TabContentProps {
  activeTab: string;
  summary: MeetingSummary;
  actionItems: ActionItem[];
  transcriptSegments: TranscriptSegment[];
  insights: any;
  onToggleActionItem: (actionId: string, currentStatus: boolean) => void;
}

export default function TabContent({
  activeTab,
  summary,
  actionItems,
  transcriptSegments,
  insights,
  onToggleActionItem,
}: TabContentProps) {
  const getBorderColor = (category: string) => {
    switch (category) {
      case 'primary':
        return 'border-primary';
      case 'accent':
        return 'border-accent';
      case 'secondary':
        return 'border-secondary';
      default:
        return 'border-primary';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High Priority':
        return 'bg-destructive/10 text-destructive';
      case 'Medium Priority':
        return 'bg-primary/10 text-primary';
      case 'Low Priority':
        return 'bg-secondary/10 text-secondary';
      default:
        return 'bg-primary/10 text-primary';
    }
  };

  const getAvatarColor = (color: string) => {
    switch (color) {
      case 'primary':
        return 'bg-primary text-white';
      case 'accent':
        return 'bg-accent text-white';
      case 'secondary':
        return 'bg-secondary text-white';
      default:
        return 'bg-primary text-white';
    }
  };

  const getTopicColor = (color: string) => {
    switch (color) {
      case 'primary':
        return 'bg-primary/10 text-primary';
      case 'accent':
        return 'bg-accent/10 text-accent';
      case 'secondary':
        return 'bg-secondary/10 text-secondary';
      default:
        return 'bg-primary/10 text-primary';
    }
  };

  if (activeTab === "summary") {
    return (
      <div className="p-6" data-testid="tab-content-summary">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Key Points */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
              <i className="fas fa-lightbulb text-primary mr-2"></i>
              Key Discussion Points
            </h3>
            <div className="space-y-3">
              {summary?.keyPoints?.map((point) => (
                <div
                  key={point.id}
                  className={`bg-muted/50 rounded-lg p-4 border-l-4 ${getBorderColor(point.category)}`}
                  data-testid={`key-point-${point.id}`}
                >
                  <p className="text-foreground">{point.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Decisions Made */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
              <i className="fas fa-check-circle text-accent mr-2"></i>
              Decisions Made
            </h3>
            <div className="space-y-3">
              {summary?.decisions?.map((decision) => (
                <div
                  key={decision.id}
                  className="flex items-start space-x-3 bg-accent/10 rounded-lg p-4"
                  data-testid={`decision-${decision.id}`}
                >
                  <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="fas fa-check text-white text-xs"></i>
                  </div>
                  <p className="text-foreground">{decision.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
            <i className="fas fa-file-alt text-secondary mr-2"></i>
            Executive Summary
          </h3>
          <div className="bg-muted/30 rounded-lg p-6 border border-border">
            <p className="text-foreground leading-relaxed" data-testid="executive-summary">
              {summary?.executiveSummary}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "action-items") {
    return (
      <div className="p-6" data-testid="tab-content-action-items">
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-foreground">Action Items & Follow-ups</h3>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <span>Sort by:</span>
              <select className="bg-input border border-border rounded px-2 py-1 text-foreground">
                <option>Due Date</option>
                <option>Priority</option>
                <option>Assignee</option>
              </select>
            </div>
          </div>

          {actionItems?.map((item) => (
            <div
              key={item.id}
              className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow"
              data-testid={`action-item-${item.id}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(item.priority)}`}>
                      {item.priority}
                    </span>
                    <span className="text-muted-foreground text-sm">Due: {item.dueDate}</span>
                  </div>
                  <h4 className="font-medium text-foreground mb-2">{item.title}</h4>
                  <p className="text-muted-foreground text-sm mb-3">{item.description}</p>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getAvatarColor('primary')}`}>
                        <span className="text-xs">{item.assigneeInitials}</span>
                      </div>
                      <span className="text-sm text-foreground">{item.assignee}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{item.team}</span>
                  </div>
                </div>
                <button
                  onClick={() => onToggleActionItem(item.id, item.isCompleted)}
                  className={`transition-colors ${
                    item.isCompleted
                      ? 'text-accent hover:text-accent/80'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                  data-testid={`toggle-action-item-${item.id}`}
                >
                  <i className={`text-lg ${item.isCompleted ? 'fas fa-check-circle' : 'fas fa-circle'}`}></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "transcript") {
    return (
      <div className="p-6" data-testid="tab-content-transcript">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Full Meeting Transcript</h3>
            <div className="flex items-center space-x-2">
              <button className="bg-secondary hover:bg-secondary/90 text-secondary-foreground px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                <i className="fas fa-search mr-1"></i>Search
              </button>
              <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                <i className="fas fa-download mr-1"></i>Export
              </button>
            </div>
          </div>

          <div className="bg-muted/30 rounded-lg p-6 max-h-96 overflow-y-auto">
            {transcriptSegments?.map((segment) => (
              <div
                key={segment.id}
                className="mb-4 pb-4 border-b border-border last:border-b-0"
                data-testid={`transcript-segment-${segment.id}`}
              >
                <div className="flex items-center space-x-3 mb-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getAvatarColor(segment.speaker.color)}`}>
                    <span className="text-xs font-medium">{segment.speaker.initials}</span>
                  </div>
                  <span className="font-medium text-foreground">{segment.speaker.name}</span>
                  <span className="text-muted-foreground text-sm">{segment.timestamp}</span>
                </div>
                <p className="text-foreground ml-11">{segment.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "insights") {
    return (
      <div className="p-6" data-testid="tab-content-insights">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Speaking Time Analysis */}
          <div className="bg-muted/30 rounded-lg p-6">
            <h4 className="font-semibold text-foreground mb-4 flex items-center">
              <i className="fas fa-chart-pie text-primary mr-2"></i>
              Speaking Time Distribution
            </h4>
            <div className="space-y-3">
              {summary?.speakingTime?.map((participant, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getAvatarColor(participant.color)}`}>
                      <span className="text-xs">{participant.initials}</span>
                    </div>
                    <span className="text-foreground text-sm">{participant.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${participant.color === 'accent' ? 'bg-accent' : participant.color === 'secondary' ? 'bg-secondary' : 'bg-primary'}`}
                        style={{ width: `${participant.percentage}%` }}
                      />
                    </div>
                    <span className="text-muted-foreground text-sm">{participant.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sentiment Analysis */}
          <div className="bg-muted/30 rounded-lg p-6">
            <h4 className="font-semibold text-foreground mb-4 flex items-center">
              <i className="fas fa-heart text-accent mr-2"></i>
              Overall Sentiment
            </h4>
            <div className="text-center">
              <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-smile text-accent text-2xl"></i>
              </div>
              <div className="text-2xl font-bold text-accent mb-1" data-testid="sentiment-score">
                {summary?.sentimentScore}%
              </div>
              <div className="text-muted-foreground text-sm">Positive</div>
            </div>
            <div className="mt-4 text-sm text-muted-foreground">
              <p>{summary?.sentimentAnalysis}</p>
            </div>
          </div>

          {/* Topics Discussed */}
          <div className="bg-muted/30 rounded-lg p-6">
            <h4 className="font-semibold text-foreground mb-4 flex items-center">
              <i className="fas fa-tags text-secondary mr-2"></i>
              Topics Discussed
            </h4>
            <div className="flex flex-wrap gap-2">
              {summary?.topics?.map((topic, index) => (
                <span
                  key={index}
                  className={`px-3 py-1 rounded-full text-sm ${getTopicColor(topic.color)}`}
                  data-testid={`topic-${index}`}
                >
                  {topic.name}
                </span>
              ))}
            </div>
          </div>

          {/* Meeting Effectiveness */}
          <div className="bg-muted/30 rounded-lg p-6">
            <h4 className="font-semibold text-foreground mb-4 flex items-center">
              <i className="fas fa-chart-line text-primary mr-2"></i>
              Meeting Effectiveness
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-foreground text-sm">Agenda Adherence</span>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-muted rounded-full h-2">
                    <div
                      className="bg-accent h-2 rounded-full"
                      style={{ width: `${summary?.effectiveness?.agendaAdherence || 0}%` }}
                    />
                  </div>
                  <span className="text-muted-foreground text-sm">{summary?.effectiveness?.agendaAdherence || 0}%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-foreground text-sm">Decision Making</span>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{ width: `${summary?.effectiveness?.decisionMaking || 0}%` }}
                    />
                  </div>
                  <span className="text-muted-foreground text-sm">{summary?.effectiveness?.decisionMaking || 0}%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-foreground text-sm">Participation</span>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-muted rounded-full h-2">
                    <div
                      className="bg-secondary h-2 rounded-full"
                      style={{ width: `${summary?.effectiveness?.participation || 0}%` }}
                    />
                  </div>
                  <span className="text-muted-foreground text-sm">{summary?.effectiveness?.participation || 0}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
