
import React, { useState, useRef } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import html2canvas from 'html2canvas';

const FORTUNE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    wealth: { type: Type.STRING },
    love: { type: Type.STRING },
    health: { type: Type.STRING },
    luckyItems: {
      type: Type.OBJECT,
      properties: {
        color: { type: Type.STRING },
        number: { type: Type.STRING },
        food: { type: Type.STRING }
      },
      required: ["color", "number", "food"]
    },
    prescription: { type: Type.STRING }
  },
  required: ["summary", "wealth", "love", "health", "luckyItems", "prescription"]
};

const MysticBackground = ({ isProfile }: { isProfile: boolean }) => (
  <div className={`fixed inset-0 pointer-events-none z-0 overflow-hidden transition-colors duration-1000 ${isProfile ? 'bg-[#0a0f1e]' : 'bg-[#050a14]'}`}>
    <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30"></div>
    <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-blue-900/10 blur-[150px] rounded-full"></div>
    <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-red-900/5 blur-[120px] rounded-full"></div>
  </div>
);

const LoadingOverlay = () => (
  <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md">
    <div className="relative w-20 h-20 mb-6 text-white">
      <div className="absolute inset-0 border border-white/10 rounded-full"></div>
      <div className="absolute inset-0 border border-t-yellow-400 rounded-full animate-spin"></div>
      <div className="absolute inset-0 flex items-center justify-center">
         <i className="fas fa-yin-yang text-2xl text-yellow-400"></i>
      </div>
    </div>
    <p className="text-white text-base font-bold animate-pulse tracking-widest">나의 운빨을 모으는 중....</p>
  </div>
);

const App = () => {
  const [step, setStep] = useState<'profile' | 'selection' | 'result'>('profile');
  const [userInfo, setUserInfo] = useState({ name: '', year: '1985', month: '05', day: '20' });
  const [loading, setLoading] = useState(false);
  const [fortune, setFortune] = useState<any>(null);
  const [periodLabel, setPeriodLabel] = useState('');
  const resultRef = useRef<HTMLDivElement>(null);

  const fetchFortune = async (label: string) => {
    setLoading(true);
    setPeriodLabel(label);
    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) throw new Error("API_KEY_MISSING");
      const ai = new GoogleGenAI({ apiKey });
      const birthDate = `${userInfo.year}-${userInfo.month}-${userInfo.day}`;
      const prompt = `성함: ${userInfo.name}, 생일: ${birthDate}. 당신은 '천기누설' 전문가입니다. '${label}'를 아주 신비롭고 영험하게 풀이하세요. 결과는 JSON으로 주세요.`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: { responseMimeType: "application/json", responseSchema: FORTUNE_SCHEMA },
      });

      setFortune(JSON.parse(response.text));
      setStep('result');
      window.scrollTo(0, 0);
    } catch (err: any) {
      alert("하늘의 응답을 받지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  const handleCapture = async () => {
    if (!resultRef.current) return;
    const canvas = await html2canvas(resultRef.current, { backgroundColor: '#050a14', scale: 2 });
    const link = document.createElement('a');
    link.download = `cheon-gi-nu-seol-${userInfo.name}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="min-h-screen max-w-md mx-auto px-6 py-10 flex flex-col items-center relative text-white">
      <MysticBackground isProfile={step === 'profile'} />
      {loading && <LoadingOverlay />}

      <header className="text-center mb-8 z-10">
        <h1 className="text-3xl text-yellow-400 mb-1 font-black drop-shadow-[0_2px_10px_rgba(0,0,0,1)] tracking-tighter">나의 운빨</h1>
        <p className="text-white/40 text-[9px] tracking-[0.5em] font-bold uppercase">THE HEAVEN'S SECRET</p>
      </header>

      <main className="w-full z-10">
        {step === 'profile' && (
          <form onSubmit={(e) => { e.preventDefault(); setStep('selection'); }} className="bg-[#0f172a] p-10 rounded-[4rem] border-2 border-white/20 shadow-2xl animate-fadeIn relative overflow-hidden text-center">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10"></div>
            
            <h2 className="text-white/60 text-[11px] font-black tracking-[0.2em] uppercase italic mb-10 relative z-10">
              INPUT YOUR DESTINY
            </h2>

            <div className="space-y-4 relative z-10">
              <input 
                className="w-full bg-[#1a2333] border-2 border-white/20 rounded-[1.5rem] p-5 text-white text-lg text-left outline-none focus:border-white transition-all font-bold placeholder-white/20" 
                placeholder="이름" 
                value={userInfo.name} 
                onChange={e => setUserInfo({ ...userInfo, name: e.target.value })} 
                required 
              />
              
              <div className="grid grid-cols-3 gap-3">
                <input 
                  className="bg-[#1a2333] border-2 border-white/20 rounded-[1.5rem] p-5 text-center outline-none focus:border-white font-bold transition-all" 
                  placeholder="1969" 
                  value={userInfo.year} 
                  onChange={e => setUserInfo({ ...userInfo, year: e.target.value })} 
                  maxLength={4} 
                  required 
                />
                <input 
                  className="bg-[#1a2333] border-2 border-white/20 rounded-[1.5rem] p-5 text-center outline-none focus:border-white font-bold transition-all" 
                  placeholder="10" 
                  value={userInfo.month} 
                  onChange={e => setUserInfo({ ...userInfo, month: e.target.value })} 
                  maxLength={2} 
                  required 
                />
                <input 
                  className="bg-[#1a2333] border-2 border-white/20 rounded-[1.5rem] p-5 text-center outline-none focus:border-white font-bold transition-all" 
                  placeholder="10" 
                  value={userInfo.day} 
                  onChange={e => setUserInfo({ ...userInfo, day: e.target.value })} 
                  maxLength={2} 
                  required 
                />
              </div>

              <button className="w-full py-6 mt-6 bg-[#7a1a1a] text-white rounded-[1.5rem] font-bold text-xl uppercase tracking-tight transition-all active:scale-95 shadow-xl hover:bg-[#9a2a2a] border-none">
                나의 운빨 보러가기
              </button>
            </div>
          </form>
        )}

        {step === 'selection' && (
          <div className="grid grid-cols-2 gap-4 w-full animate-fadeIn">
            <SelectionButton icon="fa-sun" label="오늘의 운세" onClick={() => fetchFortune("오늘의 운세")} />
            <SelectionButton icon="fa-calendar-week" label="금주의 운세" onClick={() => fetchFortune("금주의 운세")} />
            <SelectionButton icon="fa-moon" label="이번달 운세" onClick={() => fetchFortune("이번달 운세")} />
            <SelectionButton icon="fa-dragon" label="2026년 대운" onClick={() => fetchFortune("2026년 대운")} />
            <button onClick={() => setStep('profile')} className="col-span-2 mt-4 py-4 text-xs font-black text-white border border-white/20 rounded-2xl uppercase tracking-widest bg-black/40 hover:bg-white hover:text-black transition-all">다시 입력하기</button>
          </div>
        )}

        {step === 'result' && fortune && (
          <div className="space-y-6 animate-fadeIn pb-12 w-full">
            <div className="bg-[#0f172a] p-8 rounded-[3.5rem] border-2 border-white shadow-2xl text-center relative overflow-hidden" ref={resultRef}>
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10"></div>
              
              <div className="flex justify-center mb-10">
                <span className="px-6 py-2 bg-[#641111] text-white text-[12px] rounded-full border border-white/20 inline-block relative z-10 font-black tracking-tighter">
                  {userInfo.name}님의 {periodLabel}
                </span>
              </div>

              <p className="text-xl font-bold mb-12 leading-relaxed relative z-10 text-white italic px-4 drop-shadow-md">
                "{fortune.summary}"
              </p>
              
              <div className="space-y-5 mb-10 relative z-10">
                <ResultItem title="재물운" text={fortune.wealth} icon="fa-coins" color="text-yellow-400" />
                <ResultItem title="연애운" text={fortune.love} icon="fa-heart" color="text-red-400" />
                <ResultItem title="건강운" text={fortune.health} icon="fa-leaf" color="text-green-400" />
              </div>

              <div className="grid grid-cols-3 gap-3 mb-10 relative z-10">
                <LuckyBox label="행운색" value={fortune.luckyItems.color} />
                <LuckyBox label="행운수" value={fortune.luckyItems.number} />
                <LuckyBox label="행운식" value={fortune.luckyItems.food} />
              </div>

              <div className="pt-10 border-t border-white/5 text-[13px] italic font-bold text-white/40 relative z-10 leading-relaxed px-6">
                "{fortune.prescription}"
              </div>
            </div>
            
            <div className="space-y-4">
              <button className="w-full py-6 bg-white text-black rounded-3xl font-black shadow-2xl transition-all active:scale-95 uppercase tracking-widest text-base" onClick={handleCapture}>결과 이미지로 저장</button>
              <button className="w-full py-5 bg-[#1e293b] text-white rounded-3xl border border-white/10 transition-all active:scale-95 font-bold uppercase tracking-wider" onClick={() => setStep('selection')}>다른 시기 보기</button>
            </div>
          </div>
        )}
      </main>
      <footer className="mt-auto py-10 text-[10px] text-white/10 tracking-[0.6em] uppercase text-center font-black">© 2026 CHEON-GI-NU-SEOL • AI ORACLE</footer>
    </div>
  );
};

const SelectionButton = ({ icon, label, onClick }: any) => (
  <button onClick={onClick} className="bg-[#1e293b] p-8 rounded-[2.5rem] border border-white flex flex-col items-center hover:bg-white hover:text-black transition-all group active:scale-95 shadow-xl">
    <div className="w-14 h-14 rounded-full bg-black/20 flex items-center justify-center mb-4 border border-white/10 group-hover:border-black/10">
        <i className={`fas ${icon} text-2xl group-hover:scale-125 transition-transform text-yellow-400 group-hover:text-red-600`}></i>
    </div>
    <span className="font-black text-xs tracking-tighter uppercase">{label}</span>
  </button>
);

const ResultItem = ({ title, text, icon, color }: any) => (
  <div className="p-6 bg-[#161e2e] rounded-[2.5rem] border border-white text-left flex gap-5 items-start shadow-inner">
    <div className={`w-12 h-12 rounded-full bg-white/5 flex-shrink-0 flex items-center justify-center border border-white/10 ${color}`}>
        <i className={`fas ${icon} text-lg`}></i>
    </div>
    <div className="flex-1">
      <h4 className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1 text-white">{title}</h4>
      <p className="text-[14px] font-bold leading-relaxed text-slate-100">{text}</p>
    </div>
  </div>
);

const LuckyBox = ({ label, value }: any) => (
  <div className="bg-[#161e2e] border border-white p-4 rounded-2xl flex flex-col items-center">
    <p className="text-[9px] opacity-40 mb-2 uppercase tracking-tighter text-white font-black">{label}</p>
    <p className="text-[13px] font-black text-yellow-400 truncate w-full text-center">{value}</p>
  </div>
);

export default App;
