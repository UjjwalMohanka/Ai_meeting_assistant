import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FileUploadProps {
  onUploadSuccess: (meetingId: string) => void;
}

export default function FileUpload({ onUploadSuccess }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [participantCount, setParticipantCount] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiRequest("POST", "/api/meetings/upload", formData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Upload Successful",
        description: "Your meeting recording is being processed.",
      });
      onUploadSuccess(data.meetingId);
      // Reset form
      setSelectedFile(null);
      setTitle("");
      setParticipantCount("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    onError: (error: any) => {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload meeting recording.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (file: File) => {
    const allowedTypes = ['audio/mp3', 'audio/wav', 'audio/x-m4a', 'audio/mp4'];
    const allowedExtensions = ['.mp3', '.wav', '.m4a'];
    
    const hasValidType = allowedTypes.includes(file.type) || 
      allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
    
    if (!hasValidType) {
      toast({
        title: "Invalid File Type",
        description: "Please select an MP3, WAV, or M4A audio file.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please select a file smaller than 100MB.",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedFile || !title.trim() || !participantCount) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields and select an audio file.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('audio', selectedFile);
    formData.append('title', title.trim());
    formData.append('participantCount', participantCount);

    uploadMutation.mutate(formData);
  };

  return (
    <div className="mb-8">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-foreground mb-2">Upload Your Meeting Recording</h2>
        <p className="text-muted-foreground">Support for MP3, WAV, and M4A audio files up to 100MB</p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="meeting-title">Meeting Title</Label>
            <Input
              id="meeting-title"
              type="text"
              placeholder="e.g., Weekly Team Standup"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              data-testid="input-meeting-title"
            />
          </div>
          <div>
            <Label htmlFor="participant-count">Number of Participants</Label>
            <Input
              id="participant-count"
              type="number"
              min="1"
              placeholder="e.g., 5"
              value={participantCount}
              onChange={(e) => setParticipantCount(e.target.value)}
              data-testid="input-participant-count"
            />
          </div>
        </div>

        <div 
          className={`bg-card rounded-xl border-2 border-dashed p-8 transition-all ${
            isDragOver 
              ? 'border-primary bg-primary/5' 
              : selectedFile 
                ? 'border-accent bg-accent/5'
                : 'border-border hover:border-primary hover:bg-primary/5'
          }`}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          data-testid="upload-zone"
        >
          <div className="text-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
              selectedFile ? 'bg-accent/20' : 'bg-muted'
            }`}>
              <i className={`text-2xl ${
                selectedFile 
                  ? 'fas fa-check text-accent' 
                  : 'fas fa-cloud-upload-alt text-muted-foreground'
              }`}></i>
            </div>
            
            {selectedFile ? (
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {selectedFile.name}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="button-change-file"
                >
                  Change File
                </Button>
              </div>
            ) : (
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Drag and drop your audio file here
                </h3>
                <p className="text-muted-foreground mb-4">or click to browse files</p>
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="button-choose-file"
                >
                  Choose File
                </Button>
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".mp3,.wav,.m4a"
              onChange={handleFileInputChange}
              data-testid="input-file"
            />
          </div>
        </div>

        <div className="text-center">
          <Button
            type="submit"
            disabled={!selectedFile || !title.trim() || !participantCount || uploadMutation.isPending}
            className="px-8 py-3"
            data-testid="button-upload"
          >
            {uploadMutation.isPending ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Uploading...
              </>
            ) : (
              <>
                <i className="fas fa-upload mr-2"></i>
                Upload and Process
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
