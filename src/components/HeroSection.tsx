import { Sparkles, Zap, Shield, Code2 } from "lucide-react";

export default function HeroSection() {
  return (
    <div className="relative overflow-hidden rounded-2xl gradient-primary p-8 md:p-12 mb-8 animate-fade-in">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: "1s" }} />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-5 w-5 text-white" />
          <span className="text-white/90 text-sm font-medium">Powered by Multi-Agent AI</span>
        </div>
        
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
          Transform Ideas into Infrastructure
        </h2>
        
        <p className="text-white/90 text-lg max-w-2xl mb-6">
          Describe your cloud architecture in plain English. Our AI agents will parse, validate, 
          and generate production-ready Terraform code in seconds.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-white/10 backdrop-blur-sm">
            <Zap className="h-5 w-5 text-white flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-white font-semibold text-sm mb-1">Lightning Fast</h3>
              <p className="text-white/80 text-xs">Generate complete infrastructure in seconds</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-4 rounded-lg bg-white/10 backdrop-blur-sm">
            <Shield className="h-5 w-5 text-white flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-white font-semibold text-sm mb-1">Best Practices</h3>
              <p className="text-white/80 text-xs">Following AWS/Azure/GCP standards</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-4 rounded-lg bg-white/10 backdrop-blur-sm">
            <Code2 className="h-5 w-5 text-white flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-white font-semibold text-sm mb-1">Production Ready</h3>
              <p className="text-white/80 text-xs">Validated and ready to deploy</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
