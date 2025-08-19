"use client";
import { useEffect, useState } from "react";
import { getUser, setUserName } from "@/components/userLocal";

type Slide = {
  title: string;
  subtitle: string;
  rating: string; // e.g., "4.8 / 5"
  name: string;   // e.g., "Sarah M."
  body: string;
};

const slides: Slide[] = [
  {
    title: "Do Step 2 in 600 Questions, Not 4000",
    subtitle: "Less noise. More signal.",
    rating: "4.8 / 5",
    name: "Sarah M.",
    body: "Qlarity changed how I prepared. I finally focused on what matters and passed with confidence."
  },
  {
    title: "High-Yield Condensed Library",
    subtitle: "Everything in one place, not scattered.",
    rating: "4.7 / 5",
    name: "Daniel R.",
    body: "I understood high-yield topics without drowning in 4000+ questions."
  },
  {
    title: "Starter & Review Kit",
    subtitle: "Learn, Test, Master.",
    rating: "5.0 / 5",
    name: "Ayesha K.",
    body: "Qlarity helped me cut study time in half and boosted my NBME by 20 points."
  }
];

export default function AuthPage() {
  const [slide, setSlide] = useState(0);
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [name, setNameState] = useState("");
  const [email, setEmail] = useState(""); const [pwd, setPwd] = useState("");

  useEffect(() => { const id = setInterval(() => setSlide((s) => (s + 1) % slides.length), 3500); return () => clearInterval(id); }, []);
  useEffect(() => { const u = getUser(); setNameState(u.name || ""); }, []);

  const submit = (e: React.FormEvent) => { e.preventDefault(); setUserName(name || "Doctor"); window.location.href = "/"; };

  return (
    <div className="grid grid-cols-1 md:grid-cols-10 gap-6">
      {/* Left 7: slideshow */}
      <div className="md:col-span-7">
        <div className="bg-white rounded-2xl shadow p-6 h-[520px] flex flex-col">
          <div className="flyer-card flex-1">
            <div>
              <div className="text-xs text-blue-600 font-semibold tracking-wide">QLARITY â€¢ STEP 2 CK</div>
              <h2 className="text-3xl md:text-4xl font-extrabold mt-2">{slides[slide].title}</h2>
              <p className="text-gray-600 mt-1 text-lg">{slides[slide].subtitle}</p>
            </div>
            <div className="flyer-graph mt-6 mb-4 p-4">
              <div className="text-xs text-gray-600">Score improvement & time saved vs. 4k-question qbanks</div>
              <div className="mt-3 flex items-end gap-3">
                <div className="flex-1">
                  <div className="h-24 bg-blue-500 rounded-t-md" style={{height: "6.5rem"}}></div>
                  <div className="text-xs text-gray-600 mt-1">Qlarity</div>
                </div>
                <div className="flex-1">
                  <div className="h-16 bg-gray-300 rounded-t-md"></div>
                  <div className="text-xs text-gray-600 mt-1">4k Bank</div>
                </div>
              </div>
            </div>
            <div className="pt-2">
              <div className="text-sm text-amber-600 font-semibold">â˜… Ratings: {slides[slide].rating}</div>
              <div className="text-sm text-gray-700 mt-1 italic">â€œ{slides[slide].body}â€ â€“ {slides[slide].name}</div>
            </div>
          </div>
          <div className="flex justify-center gap-2 mt-3">
            {slides.map((_, i) => (
              <button key={i} onClick={() => setSlide(i)} className={`h-2 w-6 rounded-full ${i===slide ? "bg-blue-600" : "bg-gray-300"}`} aria-label={`slide ${i+1}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Right 3: auth */}
      <div className="md:col-span-3">
        <div className="bg-white rounded-2xl shadow p-6">
          <div className="mb-2 text-sm text-gray-600">Limited launch offer</div>
          <div className="text-2xl font-extrabold text-blue-600 mb-4">$20</div>

          <div className="flex gap-2 mb-4">
            <button onClick={() => setMode("login")} className={`flex-1 px-3 py-2 rounded-lg ${mode==="login"?"bg-blue-600 text-white":"bg-gray-100"}`}>Log in</button>
            <button onClick={() => setMode("signup")} className={`flex-1 px-3 py-2 rounded-lg ${mode==="signup"?"bg-blue-600 text-white":"bg-gray-100"}`}>Sign up</button>
          </div>

          <form onSubmit={submit} className="space-y-3">
            <div><label className="block text-sm text-gray-600 mb-1">Name</label><input value={name} onChange={(e)=>setNameState(e.target.value)} className="w-full border rounded-lg p-2" placeholder="Your name"/></div>
            <div><label className="block text-sm text-gray-600 mb-1">Email</label><input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full border rounded-lg p-2" placeholder="you@example.com"/></div>
            <div><label className="block text-sm text-gray-600 mb-1">Password</label><input type="password" value={pwd} onChange={(e)=>setPwd(e.target.value)} className="w-full border rounded-lg p-2" placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"/></div>
            <button className="w-full mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">Sign Up Now</button>
            <p className="text-xs text-gray-500">Mock login (name only) stored locally. We can wire real auth later.</p>
          </form>
        </div>
      </div>
    </div>
  );
}
