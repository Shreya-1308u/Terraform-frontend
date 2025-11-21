// import { useState, useRef, useEffect } from "react";
// import { Button } from "@/components/ui/button";
// import { Textarea } from "@/components/ui/textarea";
// import { Card } from "@/components/ui/card";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
// import {
//   Send,
//   Upload,
//   FileText,
//   Loader2,
//   Download,
//   Bot,
//   User,
//   Rocket,
//   X,
//   CheckCircle,
//   Code2,
// } from "lucide-react";
// import { ChatMessage as ChatMessageType } from "@/lib/api";
// import DeploymentDialog from "./DeploymentDialog";
// import { getDownloadUrl } from "@/lib/api";

// interface ChatInterfaceProps {
//   sessionId?: string;
//   userId: string;
//   cloudProvider: string;
//   onMessageSent: (response: any) => void;
//   messages: ChatMessageType[];
//   isLoading: boolean;
//   hasTerraformCode?: boolean;
// }

// export default function ChatInterface({
//   sessionId,
//   userId,
//   cloudProvider,
//   onMessageSent,
//   messages,
//   isLoading,
//   hasTerraformCode = false,
// }: ChatInterfaceProps) {
//   const [input, setInput] = useState("");
//   const [uploadedFile, setUploadedFile] = useState<File | null>(null);
//   const [showDeployDialog, setShowDeployDialog] = useState(false);
//   const scrollRef = useRef<HTMLDivElement>(null);
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   useEffect(() => {
//     if (scrollRef.current) {
//       scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
//     }
//   }, [messages]);

//   const handleSend = () => {
//     if (!input.trim() && !uploadedFile) return;
//     onMessageSent({
//       message: input || "Analyzing uploaded project...",
//       file: uploadedFile || undefined,
//     });
//     setInput("");
//     setUploadedFile(null);
//   };

//   const handleKeyPress = (e: React.KeyboardEvent) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSend();
//     }
//   };

//   const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       if (!file.name.endsWith(".zip")) {
//         toast.error("Please upload a ZIP file");
//         return;
//       }
//       if (file.size > 50 * 1024 * 1024) {
//         toast.error("File size must be less than 50MB");
//         return;
//       }
//       setUploadedFile(file);
//     }
//   };

//   return (
//     <div className="flex flex-col h-full">
//       {/* Messages Area */}
//       <ScrollArea className="flex-1 p-4">
//         <div className="max-w-4xl mx-auto space-y-4">
//           {messages.length === 0 ? (
//             <EmptyState />
//           ) : (
//             messages.map((message, idx) => (
//               <MessageBubble key={idx} message={message} />
//             ))
//           )}

//           {isLoading && <LoadingIndicator />}
//         </div>
//       </ScrollArea>

//       {/* Action Bar - Show after code is generated */}
//       {hasTerraformCode && sessionId && (
//         <div className="border-t p-4 bg-muted/30 shrink-0">
//           <div className="max-w-4xl mx-auto">
//             <Card className="p-4 border-primary/50 bg-primary/5">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center gap-3">
//                   <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
//                     <CheckCircle className="h-5 w-5 text-primary" />
//                   </div>
//                   <div>
//                     <p className="font-semibold">Code Generated Successfully!</p>
//                     <p className="text-sm text-muted-foreground">
//                       Download your files or deploy to AWS
//                     </p>
//                   </div>
//                 </div>
//                 <div className="flex gap-2">
//                   <Button
//                     variant="outline"
//                     onClick={() => window.open(getDownloadUrl(sessionId), "_blank")}
//                   >
//                     <Download className="h-4 w-4 mr-2" />
//                     Download ZIP
//                   </Button>
//                   <Button onClick={() => setShowDeployDialog(true)}>
//                     <Rocket className="h-4 w-4 mr-2" />
//                     Deploy to AWS
//                   </Button>
//                 </div>
//               </div>
//             </Card>
//           </div>
//         </div>
//       )}

//       {/* Input Area */}
//       <div className="border-t p-4 bg-background shrink-0">
//         <div className="max-w-4xl mx-auto">
//           {uploadedFile && (
//             <div className="mb-3 flex items-center gap-2 p-3 bg-muted rounded-lg">
//               <FileText className="h-4 w-4 text-primary" />
//               <span className="text-sm flex-1 truncate font-medium">
//                 {uploadedFile.name}
//               </span>
//               <Badge variant="outline">{(uploadedFile.size / 1024).toFixed(0)} KB</Badge>
//               <Button
//                 variant="ghost"
//                 size="sm"
//                 onClick={() => {
//                   setUploadedFile(null);
//                   if (fileInputRef.current) fileInputRef.current.value = "";
//                 }}
//               >
//                 <X className="h-4 w-4" />
//               </Button>
//             </div>
//           )}

//           <div className="flex gap-2">
//             <input
//               type="file"
//               ref={fileInputRef}
//               accept=".zip"
//               onChange={handleFileSelect}
//               className="hidden"
//             />

//             <Button
//               variant="outline"
//               size="icon"
//               onClick={() => fileInputRef.current?.click()}
//               disabled={isLoading}
//               title="Upload project ZIP"
//             >
//               <Upload className="h-4 w-4" />
//             </Button>

//             <Textarea
//               value={input}
//               onChange={(e) => setInput(e.target.value)}
//               onKeyDown={handleKeyPress}
//               placeholder="Describe your infrastructure needs..."
//               className="min-h-[60px] max-h-[120px] resize-none"
//               disabled={isLoading}
//             />

//             <Button
//               onClick={handleSend}
//               disabled={(!input.trim() && !uploadedFile) || isLoading}
//               size="icon"
//               className="self-end"
//             >
//               {isLoading ? (
//                 <Loader2 className="h-4 w-4 animate-spin" />
//               ) : (
//                 <Send className="h-4 w-4" />
//               )}
//             </Button>
//           </div>

//           <p className="text-xs text-muted-foreground mt-2 text-center">
//             Press Enter to send, Shift+Enter for new line
//           </p>
//         </div>
//       </div>

//       {sessionId && (
//         <DeploymentDialog
//           open={showDeployDialog}
//           onOpenChange={setShowDeployDialog}
//           userId={userId}
//           sessionId={sessionId}
//         />
//       )}
//     </div>
//   );
// }

// // ============================================================================
// // Empty State
// // ============================================================================

// function EmptyState() {
//   return (
//     <div className="text-center py-12">
//       <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
//         <Bot className="h-8 w-8 text-primary" />
//       </div>
//       <h3 className="text-lg font-semibold mb-2">Start a Conversation</h3>
//       <p className="text-muted-foreground mb-6">
//         Describe your infrastructure needs or upload a project file
//       </p>
//       <div className="flex flex-wrap gap-2 justify-center max-w-2xl mx-auto">
//         <Badge variant="outline" className="text-xs py-1.5 px-3">
//           "Create a VPC with 2 subnets"
//         </Badge>
//         <Badge variant="outline" className="text-xs py-1.5 px-3">
//           "Setup a web app with RDS"
//         </Badge>
//         <Badge variant="outline" className="text-xs py-1.5 px-3">
//           "Deploy ECS cluster"
//         </Badge>
//       </div>
//     </div>
//   );
// }

// // ============================================================================
// // Loading Indicator
// // ============================================================================

// function LoadingIndicator() {
//   return (
//     <div className="flex items-center gap-3 text-muted-foreground p-4">
//       <Loader2 className="h-5 w-5 animate-spin text-primary" />
//       <div className="space-y-1">
//         <p className="text-sm font-medium">AI is working...</p>
//         <p className="text-xs text-muted-foreground">
//           Analyzing requirements and generating Terraform code
//         </p>
//       </div>
//     </div>
//   );
// }

// // ============================================================================
// // Message Bubble
// // ============================================================================

// function MessageBubble({ message }: { message: ChatMessageType }) {
//   const isUser = message.role === "user";

//   if (message.role === "system") {
//     return (
//       <div className="flex justify-center my-4">
//         <Badge variant="outline" className="text-xs">
//           {message.content}
//         </Badge>
//       </div>
//     );
//   }

//   return (
//     <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
//       <div
//         className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
//           isUser ? "bg-primary" : "bg-muted"
//         }`}
//       >
//         {isUser ? (
//           <User className="h-4 w-4 text-primary-foreground" />
//         ) : (
//           <Bot className="h-4 w-4 text-foreground" />
//         )}
//       </div>

//       <Card
//         className={`flex-1 max-w-[80%] p-4 ${
//           isUser ? "bg-primary text-primary-foreground" : "bg-muted"
//         }`}
//       >
//         <MessageContent content={message.content} isUser={isUser} />
//         <p className="text-xs opacity-70 mt-2">
//           {new Date(message.timestamp).toLocaleTimeString()}
//         </p>
//       </Card>
//     </div>
//   );
// }

// // ============================================================================
// // Message Content
// // ============================================================================

// function MessageContent({ content, isUser }: { content: string; isUser: boolean }) {
//   const lines = content.split("\n");

//   return (
//     <div className="space-y-2">
//       {lines.map((line, idx) => {
//         // Bold headers
//         if (line.startsWith("**") && line.endsWith("**")) {
//           return (
//             <p key={idx} className="font-bold text-base">
//               {line.replace(/\*\*/g, "")}
//             </p>
//           );
//         }

//         // Bullet points
//         if (line.trim().match(/^[-•]\s/)) {
//           return (
//             <li key={idx} className="ml-4 text-sm list-disc">
//               {line.replace(/^[-•]\s*/, "")}
//             </li>
//           );
//         }

//         // Numbered lists
//         if (line.trim().match(/^\d+\.\s/)) {
//           return (
//             <li key={idx} className="ml-4 text-sm list-decimal">
//               {line.replace(/^\d+\.\s*/, "")}
//             </li>
//           );
//         }

//         // Code blocks (inline)
//         if (line.includes("`") && !line.startsWith("```")) {
//           const parts = line.split("`");
//           return (
//             <p key={idx} className="text-sm">
//               {parts.map((part, i) =>
//                 i % 2 === 0 ? (
//                   part
//                 ) : (
//                   <code
//                     key={i}
//                     className={`px-1.5 py-0.5 rounded text-xs font-mono ${
//                       isUser ? "bg-primary-foreground/20" : "bg-muted-foreground/20"
//                     }`}
//                   >
//                     {part}
//                   </code>
//                 )
//               )}
//             </p>
//           );
//         }

//         // Section headers (📄, 🔧, etc.)
//         if (line.trim().match(/^[📄🔧✅❌⚙️🚀💾📊🔐]/)) {
//           return (
//             <p key={idx} className="font-semibold text-sm mt-3 mb-1">
//               {line}
//             </p>
//           );
//         }

//         // Regular text
//         return line.trim() ? (
//           <p key={idx} className="text-sm leading-relaxed">
//             {line}
//           </p>
//         ) : (
//           <br key={idx} />
//         );
//       })}
//     </div>
//   );
// }


// COMPLETE ChatInterface.tsx - With Code Tab

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Send,
  Upload,
  FileText,
  Loader2,
  Download,
  Bot,
  User,
  Rocket,
  X,
  CheckCircle,
  Code2,
  Zap,
  Shield,
  Copy,
} from "lucide-react";
import { ChatMessage as ChatMessageType } from "@/lib/api";
import DeploymentDialog from "./DeploymentDialog";
import { getDownloadUrl } from "@/lib/api";
import { toast } from "sonner";

interface ChatInterfaceProps {
  sessionId?: string;
  userId: string;
  cloudProvider: string;
  onMessageSent: (data: { message: string; file?: File }) => void;
  messages: ChatMessageType[];
  isLoading: boolean;
  hasTerraformCode?: boolean;
}

export default function ChatInterface({
  sessionId,
  userId,
  onMessageSent,
  messages,
  isLoading,
  hasTerraformCode = false,
}: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [showDeployDialog, setShowDeployDialog] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const latestCode = messages
    .slice()
    .reverse()
    .find((m) => m.metadata?.terraform_files)?.metadata?.terraform_files;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (hasTerraformCode && latestCode) {
      setShowCode(true);
    }
  }, [hasTerraformCode, latestCode]);

  const handleSend = () => {
    if (!input.trim() && !uploadedFile) return;
    onMessageSent({
      message: input || "Analyze this project",
      file: uploadedFile || undefined,
    });
    setInput("");
    setUploadedFile(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith(".zip")) {
        toast.error("Please upload a ZIP file");
        return;
      }
      setUploadedFile(file);
    }
  };

  if (showCode && latestCode) {
    return (
      <CodeView
        files={latestCode}
        sessionId={sessionId}
        onBack={() => setShowCode(false)}
        onDeploy={() => setShowDeployDialog(true)}
        userId={userId}
      />
    );
  }

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.length === 0 ? (
            <EmptyState />
          ) : (
            messages.map((msg, idx) => <MessageBubble key={idx} message={msg} />)
          )}

          {isLoading && (
            <div className="flex gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="text-sm">Generating code...</span>
            </div>
          )}
        </div>
      </ScrollArea>

      {hasTerraformCode && (
        <div className="border-t p-3 bg-muted/10">
          <div className="max-w-4xl mx-auto">
            <Button onClick={() => setShowCode(true)} className="w-full" size="lg">
              <Code2 className="h-4 w-4 mr-2" />
              View Generated Code
            </Button>
          </div>
        </div>
      )}

      <div className="border-t p-4">
        <div className="max-w-4xl mx-auto space-y-3">
          {uploadedFile && (
            <div className="flex items-center gap-2 p-3 bg-muted rounded">
              <FileText className="h-4 w-4" />
              <span className="text-sm flex-1">{uploadedFile.name}</span>
              <Button variant="ghost" size="sm" onClick={() => setUploadedFile(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          <div className="flex gap-2">
            <input ref={fileInputRef} type="file" accept=".zip" onChange={handleFileSelect} className="hidden" />
            <Button variant="outline" size="icon" onClick={() => fileInputRef.current?.click()} disabled={isLoading}>
              <Upload className="h-4 w-4" />
            </Button>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Describe your infrastructure..."
              className="min-h-[56px]"
              disabled={isLoading}
            />
            <Button onClick={handleSend} disabled={(!input.trim() && !uploadedFile) || isLoading} size="icon" className="self-end">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>

      {sessionId && <DeploymentDialog open={showDeployDialog} onOpenChange={setShowDeployDialog} userId={userId} sessionId={sessionId} />}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="space-y-12 py-12">
      <div className="text-center">
        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <Bot className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl font-bold mb-4">Hi, how are you?</h1>
        <p className="text-lg text-muted-foreground">Upload your project ZIP and I'll generate Terraform code</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {[
          { icon: Zap, title: "Lightning Fast", desc: "Generate in seconds" },
          { icon: Shield, title: "Best Practices", desc: "AWS/Azure/GCP standards" },
          { icon: Code2, title: "Production Ready", desc: "Deploy instantly" },
        ].map((f, i) => (
          <Card key={i} className="p-6">
            <div className="h-12 w-12 rounded-lg bg-primary/20 flex items-center justify-center mb-3">
              <f.icon className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">{f.title}</h3>
            <p className="text-sm text-muted-foreground">{f.desc}</p>
          </Card>
        ))}
      </div>

      <Card className="p-8">
        <h2 className="text-2xl font-bold mb-6 text-center">How It Works</h2>
        <div className="grid grid-cols-4 gap-6">
          {[
            { num: 1, title: "Upload", desc: "Upload ZIP" },
            { num: 2, title: "Analyze", desc: "AI analyzes" },
            { num: 3, title: "Generate", desc: "Get code" },
            { num: 4, title: "Deploy", desc: "Deploy to AWS" },
          ].map((s) => (
            <div key={s.num} className="text-center">
              <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-3 font-bold">
                {s.num}
              </div>
              <h3 className="font-semibold mb-1">{s.title}</h3>
              <p className="text-xs text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessageType }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div className={`h-8 w-8 rounded-full flex items-center justify-center ${isUser ? "bg-primary" : "bg-muted"}`}>
        {isUser ? <User className="h-4 w-4 text-primary-foreground" /> : <Bot className="h-4 w-4" />}
      </div>
      <Card className={`flex-1 max-w-[80%] p-4 ${isUser ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
        <div className="text-sm whitespace-pre-wrap">{message.content}</div>
        <p className="text-xs opacity-70 mt-2">{new Date(message.timestamp).toLocaleTimeString()}</p>
      </Card>
    </div>
  );
}

// Replace the CodeView function in ChatInterface.tsx:

function CodeView({ files, sessionId, onBack, onDeploy, userId }: any) {
  const [activeFile, setActiveFile] = useState("main.tf");
  const [copied, setCopied] = useState(false);
  const [showDeployDialog, setShowDeployDialog] = useState(false);

  const fileList = Object.keys(files);

  const handleCopy = () => {
    navigator.clipboard.writeText(files[activeFile]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Copied!");
  };

  return (
    <>
      <div className="flex flex-col h-full">
        <div className="border-b p-4 flex items-center justify-between">
          <div className="flex gap-2">
            <Button variant="outline" onClick={onBack}>← Back to Chat</Button>
            {fileList.map((f) => (
              <Button
                key={f}
                size="sm"
                variant={activeFile === f ? "default" : "ghost"}
                onClick={() => setActiveFile(f)}
                className="font-mono text-xs"
              >
                {f}
              </Button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCopy}>
              {copied ? <CheckCircle className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button variant="outline" onClick={() => window.open(getDownloadUrl(sessionId), "_blank")}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button onClick={() => setShowDeployDialog(true)}>
              <Rocket className="h-4 w-4 mr-2" />
              Deploy
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1 p-6">
          <pre className="text-xs font-mono bg-muted/30 p-4 rounded">
            <code>{files[activeFile]}</code>
          </pre>
        </ScrollArea>
      </div>

      {/* Deploy Dialog */}
      <DeploymentDialog
        open={showDeployDialog}
        onOpenChange={setShowDeployDialog}
        userId={userId}
        sessionId={sessionId || ""}
      />
    </>
  );
}