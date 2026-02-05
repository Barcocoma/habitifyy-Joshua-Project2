
import React from 'react';
import { Star, Apple, Play, Timer, StickyNote, Smile, Lock, RefreshCw, Zap, MessageSquare } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
  onSignInClick?: () => void;
  onSignUpClick?: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart, onSignInClick, onSignUpClick }) => {
  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-blue-100 overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">hf</div>
              <span className="text-2xl font-black tracking-tight text-gray-900">HabitFlow</span>
            </div>
            <nav className="hidden md:flex items-center space-x-6 text-sm font-semibold text-gray-600">
              <a href="#" className="hover:text-blue-600 transition-colors">@UseHabitFlow</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Download</a>
              <a href="#" className="hover:text-blue-600 transition-colors">For Team</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Pricing</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Blog</a>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={onSignInClick || onStart} className="px-5 py-2.5 text-sm font-bold text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">Sign In</button>
            <button onClick={onSignUpClick || onStart} className="px-6 py-2.5 text-sm font-bold bg-blue-600 text-white rounded-lg shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95">Sign Up</button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h1 className="text-6xl md:text-8xl font-black tracking-tight leading-[1.1] text-gray-900">
            Build Better Habits, <br /> Build a Better Life
          </h1>
          <p className="text-xl text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
            Harness the power of our personalized habit tracker app to streamline your everyday routines and achieve your goals.
          </p>
          <button 
            onClick={onStart}
            className="px-10 py-5 bg-blue-600 text-white text-lg font-bold rounded-xl shadow-xl shadow-blue-200 hover:bg-blue-700 hover:-translate-y-1 transition-all active:scale-95"
          >
            Try HabitFlow Free
          </button>
        </div>
      </section>

      {/* Ratings Section */}
      <section className="py-12 px-4 border-b border-gray-100">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 items-center">
          <div className="flex flex-col items-center space-y-2">
            <div className="flex items-center space-x-2 text-gray-400">
               <Apple size={20} className="fill-current" />
               <span className="font-bold">App Store</span>
            </div>
            <div className="flex text-orange-400">
              {[...Array(5)].map((_, i) => <Star key={i} size={24} className="fill-current" />)}
            </div>
            <p className="text-gray-500 font-medium">AVG 4.6 rating from 152,093+ users</p>
          </div>
          
          <div className="flex flex-col items-center space-y-2">
            <div className="flex items-center space-x-2 text-gray-400">
               <Play size={20} className="fill-current" />
               <span className="font-bold">Play Store</span>
            </div>
            <div className="flex text-orange-400">
              {[...Array(5)].map((_, i) => <Star key={i} size={24} className="fill-current" />)}
            </div>
            <p className="text-gray-500 font-medium">AVG 4.4 rating from 28,125+ users</p>
          </div>

          <div className="flex flex-col items-center space-y-1">
             <div className="relative">
                <div className="absolute -inset-4 border-4 border-gray-200 rounded-full border-t-transparent opacity-20"></div>
                <Apple size={32} className="text-gray-900" />
             </div>
             <p className="text-xl font-black mt-4">App of the Day</p>
             <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">App Store</p>
          </div>
        </div>
      </section>

      {/* Showcase Mockups */}
      <section className="py-20 relative bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 flex justify-center">
          <img 
            src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=2070" 
            alt="HabitFlow Showcase" 
            className="w-full max-w-5xl rounded-3xl shadow-2xl ring-1 ring-gray-200 animate-in zoom-in-95 duration-700"
          />
        </div>
      </section>

      {/* Organize Section */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="flex items-center space-x-4">
             <div className="p-3 bg-blue-100 rounded-2xl text-blue-600">
                <RefreshCw size={32} />
             </div>
             <h2 className="text-4xl font-black tracking-tight">Organize, Execute, Triumph</h2>
          </div>
          <p className="text-lg text-gray-500 font-medium max-w-2xl leading-relaxed">
            Start your day right with a clear, organized schedule that keeps you on track for success. Here's an example of how your day with HabitFlow could look:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'Morning', color: 'bg-blue-500', items: ['Run', 'Meditate', 'Plan the day', 'Read', 'Hydrate'] },
              { title: 'Noon', color: 'bg-orange-500', items: ['Healthy Lunch', 'Connect with a colleague', 'Express gratitude'] },
              { title: 'Night', color: 'bg-purple-600', items: ['Reflect', 'Wind Down', 'Disconnect from screens', 'Prepare for tomorrow'] }
            ].map((col) => (
              <div key={col.title} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className={`${col.color} text-white px-6 py-4 flex items-center space-x-2 font-bold`}>
                   <Zap size={18} />
                   <span>{col.title}</span>
                </div>
                <div className="p-6 space-y-4">
                  {col.items.map((item, idx) => (
                    <div key={item} className="p-4 rounded-xl border border-gray-100 text-sm font-semibold flex flex-col">
                      <span>{item}</span>
                      <span className="text-gray-400 text-xs mt-1">{idx + 8}:00 AM</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section className="py-24 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto space-y-12">
           <div className="space-y-4">
              <Zap className="text-blue-600" size={48} />
              <h2 className="text-4xl font-black tracking-tight">Innovative Tools for <br /> Habit Mastery</h2>
              <p className="text-gray-500 font-medium text-lg">Unlock a world of possibilities with our comprehensive toolkit.</p>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-gray-200 overflow-hidden rounded-3xl border border-gray-200">
             {[
               { icon: <Timer />, title: 'Built-in Timer', desc: 'Our intuitive built-in timer helps you stay focused and productive.' },
               { icon: <StickyNote />, title: 'Built-in Notes', desc: 'Capture and reflect on your thoughts, fostering self-awareness.' },
               { icon: <Smile />, title: 'Mood Tracking', desc: 'Track your emotional health and understand its effects on your habits.' },
               { icon: <Lock />, title: 'Privacy Lock', desc: 'Preserve your privacy with our secure feature, safeguarding data.' },
               { icon: <RefreshCw />, title: 'Apple Health Sync', desc: 'Synchronize your health data from Apple Health for a full view.' },
               { icon: <RefreshCw />, title: 'Google Fit Sync', desc: 'Seamlessly integrate with Google Fit to track fitness milestones.' },
             ].map((tool) => (
               <div key={tool.title} className="bg-white p-10 space-y-6 hover:bg-gray-50 transition-colors">
                 <div className="text-blue-600">{tool.icon}</div>
                 <h3 className="text-xl font-black">{tool.title}</h3>
                 <p className="text-gray-500 font-medium leading-relaxed">{tool.desc}</p>
               </div>
             ))}
           </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto text-center space-y-16">
          <div className="space-y-4">
            <div className="flex justify-center space-x-[-10px]">
               {[1,2,3,4].map(i => <img key={i} src={`https://i.pravatar.cc/150?u=${i}`} className="w-12 h-12 rounded-full border-2 border-white shadow-sm" />)}
            </div>
            <h2 className="text-4xl font-black tracking-tight">Proven Success Stories</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
            <div className="p-10 rounded-3xl bg-blue-50/50 border border-blue-100 flex flex-col justify-between">
              <p className="text-xl font-medium italic text-gray-700 leading-relaxed">
                "Before HabitFlow, I struggled with managing my time effectively and often felt overwhelmed. But the app has helped me create a well-structured routine and stick to it."
              </p>
              <div className="mt-8 flex items-center space-x-4">
                 <img src="https://i.pravatar.cc/150?u=jennifer" className="w-12 h-12 rounded-full" />
                 <div>
                    <p className="font-bold">Jennifer Ellison</p>
                    <p className="text-sm text-gray-500">Product Manager</p>
                 </div>
              </div>
            </div>
            <div className="p-10 rounded-3xl bg-gray-50 border border-gray-100 flex flex-col justify-between">
              <p className="text-xl font-medium italic text-gray-700 leading-relaxed">
                "HabitFlow is a game-changer for me. I've been able to set fitness goals and maintain consistency, all while tracking my progress. The app motivates me to keep going."
              </p>
              <div className="mt-8 flex items-center space-x-4">
                 <img src="https://i.pravatar.cc/150?u=thomas" className="w-12 h-12 rounded-full" />
                 <div>
                    <p className="font-bold">Thomas Maxwell</p>
                    <p className="text-sm text-gray-500">Fitness Enthusiast</p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto text-center space-y-10">
           <button onClick={onStart} className="px-12 py-5 bg-blue-600 text-white text-lg font-bold rounded-xl shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95">Try HabitFlow Free</button>
           <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Or download HabitFlow on your preferred platform:</p>
           <div className="flex flex-wrap justify-center gap-4">
              <div className="bg-black text-white px-6 py-2.5 rounded-xl flex items-center space-x-3 cursor-pointer hover:bg-gray-900 transition-colors">
                <Apple size={24} fill="white" />
                <div className="text-left">
                  <p className="text-[10px] leading-tight opacity-70">Download on the</p>
                  <p className="text-sm font-bold leading-tight">App Store</p>
                </div>
              </div>
              <div className="bg-black text-white px-6 py-2.5 rounded-xl flex items-center space-x-3 cursor-pointer hover:bg-gray-900 transition-colors">
                <Play size={24} fill="white" />
                <div className="text-left">
                  <p className="text-[10px] leading-tight opacity-70">Get it on</p>
                  <p className="text-sm font-bold leading-tight">Google Play</p>
                </div>
              </div>
           </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1a1a1a] text-gray-400 py-20">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12">
          <div className="col-span-2 lg:col-span-1 space-y-6">
            <div className="flex items-center space-x-2 text-white">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center font-bold text-xs">hf</div>
              <span className="text-xl font-black">HabitFlow</span>
            </div>
            <p className="text-sm leading-relaxed">Enhance productivity, improve fitness, or simply form healthier daily habits.</p>
          </div>
          <div className="space-y-4">
            <h4 className="text-white font-bold text-sm uppercase tracking-widest">Resources</h4>
            <ul className="text-sm space-y-2">
              <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-white transition-colors">API Documentation</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Translate Habitify</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Zapier Integration</a></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-white font-bold text-sm uppercase tracking-widest">Social</h4>
            <ul className="text-sm space-y-2">
              <li><a href="#" className="hover:text-white transition-colors">Twitter</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Facebook</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Community</a></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-white font-bold text-sm uppercase tracking-widest">Learn More</h4>
            <ul className="text-sm space-y-2">
              <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Reviews</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-20 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-xs font-bold">
          <div className="flex space-x-6">
            <span>© 2025 HabitFlow</span>
            <a href="#" className="hover:text-white">Terms</a>
            <a href="#" className="hover:text-white">Privacy Policy</a>
          </div>
          <div className="flex items-center space-x-2">
             <MessageSquare size={16} />
             <span>Need help? Chat with us</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
