// import { useState, useEffect } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import ChatInterface from "@/components/ChatInterface";
// import SessionSidebar from "@/components/SessionSidebar";
// import CredentialsDialog from "@/components/CredentialsDialog";
// import {
//   sendChatMessage,
//   sendChatMessageWithUpload,
//   getUserSessions,
//   getConversationHistory,
//   archiveSession,
//   ChatMessage,
// } from "@/lib/api";
// import { toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { Key, Menu } from "lucide-react";

// const USER_ID = "Shreya";

// export default function Index() {
//   const [currentSessionId, setCurrentSessionId] = useState<string | undefined>();
//   const [messages, setMessages] = useState<ChatMessage[]>([]);
//   const [cloudProvider] = useState("aws");
//   const [hasTerraformCode, setHasTerraformCode] = useState(false);
//   const [showCredentialsDialog, setShowCredentialsDialog] = useState(false);
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   const queryClient = useQueryClient();

//   const { data: sessionsData, isLoading: sessionsLoading } = useQuery({
//     queryKey: ["sessions", USER_ID],
//     queryFn: () => getUserSessions(USER_ID, "active"),
//     refetchInterval: 10000,
//   });

//   const sessions = sessionsData || [];

//   useEffect(() => {
//     if (currentSessionId) {
//       loadConversation(currentSessionId);
//     } else {
//       setMessages([]);
//       setHasTerraformCode(false);
//     }
//   }, [currentSessionId]);

//   const loadConversation = async (sessionId: string) => {
//     try {
//       const history = await getConversationHistory(sessionId);
//       if (history?.messages) {
//         setMessages(history.messages);
//         const hasCode = history.messages.some(
//           (msg) => msg.metadata?.terraform_files
//         );
//         setHasTerraformCode(hasCode);
//       }
//     } catch (error) {
//       toast.error("Failed to load conversation");
//     }
//   };

//   const sendMessageMutation = useMutation({
//     mutationFn: async ({ message, file }: { message: string; file?: File }) => {
//       if (file) {
//         return sendChatMessageWithUpload(USER_ID, message, file, cloudProvider, currentSessionId);
//       }
//       return sendChatMessage({
//         user_id: USER_ID,
//         message,
//         session_id: currentSessionId,
//         cloud_provider: cloudProvider,
//       });
//     },
//     onSuccess: (response) => {
//       if (!currentSessionId) setCurrentSessionId(response.session_id);

//       setMessages((prev) => [
//         ...prev,
//         {
//           id: response.message_id || Date.now().toString(),
//           role: "assistant",
//           content: response.content || "",
//           timestamp: response.timestamp || new Date().toISOString(),
//           metadata: { terraform_files: response.terraform_code },
//         },
//       ]);

//       if (response.terraform_code) {
//         setHasTerraformCode(true);
//         toast.success("Code generated!");
//       }

//       queryClient.invalidateQueries({ queryKey: ["sessions"] });
//     },
//     onError: (error: Error) => {
//       toast.error("Failed", { description: error.message });
//     },
//   });

//   const archiveMutation = useMutation({
//     mutationFn: archiveSession,
//     onSuccess: () => {
//       toast.success("Deleted");
//       queryClient.invalidateQueries({ queryKey: ["sessions"] });
//       if (currentSessionId) setCurrentSessionId(undefined);
//     },
//   });

//   const handleMessageSent = ({ message, file }: { message: string; file?: File }) => {
//     setMessages((prev) => [
//       ...prev,
//       {
//         id: Date.now().toString(),
//         role: "user",
//         content: message || "Analyzing project...",
//         timestamp: new Date().toISOString(),
//       },
//     ]);
//     sendMessageMutation.mutate({ message, file });
//   };

//   return (
//     <div className="h-screen flex flex-col overflow-hidden">
//       {/* Header */}
//       <div className="border-b px-4 py-3 shrink-0">
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
//               <Menu className="h-5 w-5" />
//             </Button>
//             <h1 className="text-lg font-semibold">Terraform Generator</h1>
//           </div>
//           <Button variant="outline" size="sm" onClick={() => setShowCredentialsDialog(true)}>
//             <Key className="h-4 w-4 mr-2" />
//             Credentials
//           </Button>
//         </div>
//       </div>

//       <div className="flex flex-1 min-h-0 relative">
//         {/* Sidebar */}
//         {sidebarOpen && (
//           <div className="w-80 border-r absolute md:relative h-full z-10 bg-background">
//             <SessionSidebar
//               sessions={sessions}
//               currentSessionId={currentSessionId}
//               onSelectSession={(id) => {
//                 setCurrentSessionId(id);
//                 setSidebarOpen(false);
//               }}
//               onNewSession={() => {
//                 setCurrentSessionId(undefined);
//                 setMessages([]);
//                 setHasTerraformCode(false);
//                 setSidebarOpen(false);
//               }}
//               onArchiveSession={(id) => archiveMutation.mutate(id)}
//               isLoading={sessionsLoading}
//             />
//           </div>
//         )}

//         {/* Chat */}
//         <div className="flex-1">
//           <ChatInterface
//             sessionId={currentSessionId}
//             userId={USER_ID}
//             cloudProvider={cloudProvider}
//             onMessageSent={handleMessageSent}
//             messages={messages}
//             isLoading={sendMessageMutation.isPending}
//             hasTerraformCode={hasTerraformCode}
//           />
//         </div>
//       </div>

//       <CredentialsDialog
//         open={showCredentialsDialog}
//         onOpenChange={setShowCredentialsDialog}
//         userId={USER_ID}
//       />
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ChatInterface from "@/components/ChatInterface";
import SessionSidebar from "@/components/SessionSidebar";
import CredentialsDialog from "@/components/CredentialsDialog";
import {
  sendChatMessage,
  sendChatMessageWithUpload,
  getUserSessions,
  getConversationHistory,
  archiveSession,
  ChatMessage,
} from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Key, Menu } from "lucide-react";

const USER_ID = "Shreya";

export default function Index() {
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);
  const [currentSessionId, setCurrentSessionId] = useState<string | undefined>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasTerraformCode, setHasTerraformCode] = useState(false);
  const [showCredentialsDialog, setShowCredentialsDialog] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);



  const queryClient = useQueryClient();

  

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ["sessions", USER_ID],
    queryFn: () => getUserSessions(USER_ID, "active"),
    refetchInterval: 10000,
  });

  useEffect(() => {
    if (currentSessionId) {
      loadConversation(currentSessionId);
    } else {
      setMessages([]);
      setHasTerraformCode(false);
    }
  }, [currentSessionId]);


  const loadConversation = async (sessionId: string) => {
    try {
      const history = await getConversationHistory(sessionId);
      if (history?.messages) {
        setMessages(history.messages);
        setHasTerraformCode(
          history.messages.some((m) => m.metadata?.terraform_files)
        );
      }
    } catch (error) {
      toast.error("Failed to load");
    }
  };

  const sendMessageMutation = useMutation({
    mutationFn: async ({ message, file }: { message: string; file?: File }) => {
      if (file) {
        return sendChatMessageWithUpload(USER_ID, message, file, "aws", currentSessionId);
      }
      return sendChatMessage({
        user_id: USER_ID,
        message,
        session_id: currentSessionId,
        cloud_provider: "aws",
      });
    },
    onSuccess: (response) => {
      if (!currentSessionId) setCurrentSessionId(response.session_id);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content: response.content || "",
          timestamp: new Date().toISOString(),
          metadata: { terraform_files: response.terraform_code },
        },
      ]);

      if (response.terraform_code) {
        setHasTerraformCode(true);
        toast.success("Code generated!");
      }

      queryClient.invalidateQueries({ queryKey: ["sessions"] });
    },
    onError: (error: Error) => {
      toast.error("Failed", { description: error.message });
    },
  });

  const archiveMutation = useMutation({
    mutationFn: archiveSession,
    onSuccess: () => {
      toast.success("Deleted");
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      if (currentSessionId) setCurrentSessionId(undefined);
    },
  });

  const handleMessageSent = ({ message, file }: { message: string; file?: File }) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        role: "user",
        content: message || "Analyzing project...",
        timestamp: new Date().toISOString(),
      },
    ]);
    sendMessageMutation.mutate({ message, file });
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b px-4 py-3 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold">Terraform Generator</h1>
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowCredentialsDialog(true)}>
            <Key className="h-4 w-4 mr-2" />
            Credentials
          </Button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 relative">
        {/* Toggleable Sidebar */}
        {sidebarOpen && (
          <div className="w-80 border-r absolute md:relative h-full z-10 bg-background">
            <SessionSidebar
              sessions={sessions}
              currentSessionId={currentSessionId}
              onSelectSession={(id) => {
                setCurrentSessionId(id);
                setSidebarOpen(false);
              }}
              onNewSession={() => {
                setCurrentSessionId(undefined);
                setMessages([]);
                setHasTerraformCode(false);
                setSidebarOpen(false);
              }}
              onArchiveSession={(id) => archiveMutation.mutate(id)}
              isLoading={sessionsLoading}
            />
          </div>
        )}

        {/* Main Chat */}
        <div className="flex-1">
          <ChatInterface
            sessionId={currentSessionId}
            userId={USER_ID}
            cloudProvider="aws"
            onMessageSent={handleMessageSent}
            messages={messages}
            isLoading={sendMessageMutation.isPending}
            hasTerraformCode={hasTerraformCode}
          />
        </div>
      </div>

      <CredentialsDialog
        open={showCredentialsDialog}
        onOpenChange={setShowCredentialsDialog}
        userId={USER_ID}
      />
    </div>
  );
}