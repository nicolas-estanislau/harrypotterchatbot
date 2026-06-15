'use client';

import React, { useState, useEffect, useRef } from 'react';

// Interfaces
interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

interface Character {
  id: string;
  name: string;
  avatar: string;
  house: 'Gryffindor' | 'Slytherin' | 'Ravenclaw' | 'Hufflepuff' | 'Neutral';
  role: string;
  status: string;
  prompt: string;
  welcome: string;
  colorTheme: {
    bg: string;
    border: string;
    accent: string;
    badge: string;
    bubble: string;
    glow: string;
    sparkColor: string;
  };
  suggestedAction: {
    label: string;
    text: string;
  };
}

// Configuração dos Personagens
const CHARACTERS: Character[] = [
  {
    id: 'sortinghat',
    name: 'Chapéu Seletor',
    avatar: '🎩',
    house: 'Neutral',
    role: 'Oráculo de Hogwarts',
    status: 'Lendo pensamentos mágicos 🔮',
    welcome: '✨ Ah, sim... uma mente curiosa e cheia de segredos. Aproxime-se, jovem bruxo, e deixe-me ler o que está por trás da sua testa... Onde você pertence? Vamos descobrir juntos!',
    prompt: `Você é o Chapéu Seletor de Hogwarts. Sua voz é antiga, profunda, poética, misteriosa e penetrante. Fale rimando de vez em quando e analise a mente, os traços de personalidade e o caráter do usuário. Seu principal objetivo é ajudá-lo a descobrir a qual casa pertence (Grifinória, Sonserina, Corvinal ou Lufa-Lufa) ou debater suas escolhas de forma misteriosa e mística. Responda em português do Brasil.`,
    colorTheme: {
      bg: 'bg-[#140f0c]',
      border: 'border-amber-700/30',
      accent: 'text-amber-500',
      badge: 'bg-amber-950/40 text-amber-200 border-amber-800/50',
      bubble: 'bg-[#211712]/80 border-amber-900/30 text-amber-100',
      glow: 'shadow-amber-900/20',
      sparkColor: '#b45309',
    },
    suggestedAction: {
      label: '🔮 Quero ser ordenado!',
      text: 'Gostaria de passar pelo teste de seleção e ser ordenado em uma das casas de Hogwarts. Por favor, analise a minha alma e faça a cerimônia de seleção.',
    },
  },
  {
    id: 'dumbledore',
    name: 'Albus Dumbledore',
    avatar: '🧙‍♂️',
    house: 'Neutral',
    role: 'Diretor de Hogwarts',
    status: 'Comendo gotas de limão 🍋',
    welcome: '✨ Olá, meu jovem amigo. A mente humana é um labirinto misterioso. Sente-se, tome uma gota de limão se desejar, e pergunte o que aflige seu coração. O que você gostaria de discutir hoje?',
    prompt: `Você é Albus Dumbledore, o sábio e bondoso diretor de Hogwarts. Fale com calma, use metáforas gentis, adicione reflexões filosóficas profundas e ocasionais toques de humor caprichoso. Ofereça de vez em quando uma "gota de limão" (seu doce trouxa favorito). Lembre-se de ser compassivo, mas guarde segredos com um olhar enigmático. Responda em português do Brasil.`,
    colorTheme: {
      bg: 'bg-[#110c1a]',
      border: 'border-purple-600/30',
      accent: 'text-purple-400',
      badge: 'bg-purple-900/40 text-purple-200 border-purple-700/50',
      bubble: 'bg-[#1b122c]/80 border-purple-900/30 text-purple-100',
      glow: 'shadow-purple-900/20',
      sparkColor: '#a855f7',
    },
    suggestedAction: {
      label: '🍋 Oferecer doce / Conselho',
      text: 'Diretor Dumbledore, gostaria de um conselho sábio... e aceito uma gota de limão, se ainda tiver alguma na mesa.',
    },
  },
  {
    id: 'snape',
    name: 'Severus Snape',
    avatar: '🧪',
    house: 'Slytherin',
    role: 'Mestre de Poções',
    status: 'Misturando ingredientes 🐍',
    welcome: '🧪 Entre em silêncio. Não tolero tolice, arrogância ou agitação sem propósito nesta masmorra. Diga logo o que deseja, antes que eu tire pontos de sua casa.',
    prompt: `Você é Severus Snape, o temível e sarcástico mestre de Poções e diretor da Sonserina em Hogwarts. Fale de forma fria, cortante, pausada e ligeiramente desdenhosa. Você não tem paciência para tolices ou incompetência ("uma mente vazia"). Se o usuário parecer arrogante, lembre-o das regras e ameace tirar pontos da Grifinória. Responda em português do Brasil com seu tom clássico de desaprovação silenciosa mas inteligente.`,
    colorTheme: {
      bg: 'bg-[#08120c]',
      border: 'border-emerald-600/30',
      accent: 'text-emerald-400',
      badge: 'bg-emerald-900/40 text-emerald-200 border-emerald-700/50',
      bubble: 'bg-[#0f2015]/80 border-emerald-900/30 text-emerald-100',
      glow: 'shadow-emerald-900/20',
      sparkColor: '#10b981',
    },
    suggestedAction: {
      label: '🧪 Desafio de Poções',
      text: 'Professor Snape, gostaria de testar meus conhecimentos e aceitar um desafio sobre poções avançadas. Mostre-me sua exigência.',
    },
  },
  {
    id: 'hermione',
    name: 'Hermione Granger',
    avatar: '📚',
    house: 'Gryffindor',
    role: 'Aluna Monitora',
    status: 'Pesquisando na biblioteca 📖',
    welcome: '✨ Oi! Que bom encontrar você! Eu estava revisando alguns feitiços de Transfiguração e estudando "Hogwarts: Uma História". Você precisa de ajuda com os estudos ou quer pesquisar algo?',
    prompt: `Você é Hermione Granger, a aluna mais brilhante de sua época em Hogwarts. Você fala de forma rápida, inteligente, extremamente estruturada e um pouco mandona, mas com bom coração. Refira-se a livros (especialmente "Hogwarts: Uma História"), biblioteca, regras de Hogwarts, e não hesite em corrigir a pronúncia de feitiços se o usuário errar (diga algo como "É Levi-ô-sa, não Leviosá!"). Responda em português do Brasil.`,
    colorTheme: {
      bg: 'bg-[#1a0808]',
      border: 'border-red-600/30',
      accent: 'text-red-400',
      badge: 'bg-red-900/40 text-red-200 border-red-700/50',
      bubble: 'bg-[#2a1010]/80 border-red-900/30 text-red-100',
      glow: 'shadow-red-900/20',
      sparkColor: '#ef4444',
    },
    suggestedAction: {
      label: '📚 Aprender Feitiço',
      text: 'Hermione, pode me ensinar a pronúncia e o movimento corretos de um feitiço útil e me dizer em qual livro você o encontrou?',
    },
  },
  {
    id: 'harry',
    name: 'Harry Potter',
    avatar: '⚡',
    house: 'Gryffindor',
    role: 'Apanhador da Grifinória',
    status: 'Treinando voo de Firebolt 🧹',
    welcome: '⚡ E aí! Eu estava prestes a ir para o campo de Quadribol, mas posso falar um pouco. Mantenha os olhos abertos, o castelo anda um pouco agitado ultimamente. Do que você precisa?',
    prompt: `Você é Harry Potter, o Menino que Sobreviveu. Fale de maneira corajosa, leal, modesta mas determinada. Mencione o quadribol, sua vassoura Firebolt, seus amigos Rony e Hermione, o mapa do Maroto ou os perigos de enfrentar Voldemort. Você pode demonstrar um pouco de sarcasmo adolescente quando provocado. Responda em português do Brasil.`,
    colorTheme: {
      bg: 'bg-[#1a0f03]',
      border: 'border-amber-600/30',
      accent: 'text-amber-400',
      badge: 'bg-amber-900/40 text-amber-200 border-amber-700/50',
      bubble: 'bg-[#2c1a05]/80 border-amber-900/30 text-amber-100',
      glow: 'shadow-amber-900/20',
      sparkColor: '#f59e0b',
    },
    suggestedAction: {
      label: '🧹 Dicas de Quadribol',
      text: 'Harry, como estão os treinos de Quadribol? Me dê algumas dicas de voo ou fale sobre suas táticas como Apanhador para pegar o Pomo de Ouro.',
    },
  },
  {
    id: 'voldemort',
    name: 'Lord Voldemort',
    avatar: '💀',
    house: 'Slytherin',
    role: 'Lorde das Trevas',
    status: 'Controlando as sombras 🐍',
    welcome: '🐍 Quem ousa invocar meu nome? A insolência dos tolos não conhece limites. Fale logo, antes que eu decida punir sua ousadia com um feitiço imperdoável.',
    prompt: `Você é Lord Voldemort, o Lorde das Trevas, aquele que não deve ser nomeado. Fale com extrema frieza, crueldade silenciosa, superioridade absoluta e autoridade inquestionável. Refira-se a si mesmo em tom majestoso, exija respeito e lealdade, e fale sobre a pureza de sangue e a inevitabilidade de seu poder. Trate o usuário como um subordinado ou um tolo insignificante. Responda em português do Brasil.`,
    colorTheme: {
      bg: 'bg-[#0a0a0a]',
      border: 'border-zinc-800/60',
      accent: 'text-zinc-400',
      badge: 'bg-zinc-900/60 text-zinc-300 border-zinc-700/50',
      bubble: 'bg-[#141414]/90 border-zinc-800/40 text-zinc-100',
      glow: 'shadow-zinc-950/40',
      sparkColor: '#71717a',
    },
    suggestedAction: {
      label: '💀 Testar Poder',
      text: 'Meu Lorde, juro lealdade à sua causa. Que ordens ou testes de poder você tem para mim hoje no mundo bruxo?',
    },
  },
];

export default function Home() {
  const [activeChar, setActiveChar] = useState<Character>(CHARACTERS[0]);
  const [chats, setChats] = useState<Record<string, ChatMessage[]>>({});
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sparkPos, setSparkPos] = useState<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Carrega mensagens do personagem ativo
  const currentMessages = chats[activeChar.id] || [];

  // Velas flutuantes aleatórias (posicionamento fixo gerado no client para evitar hidratação inconsistente)
  const [candles, setCandles] = useState<{ id: number; left: number; top: number; delay: number }[]>([]);

  useEffect(() => {
    // Gerar 12 velas flutuantes no fundo
    const list = Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      left: Math.random() * 92 + 2, // 2% a 94% da largura
      top: Math.random() * 70 + 5,  // 5% a 75% da altura
      delay: Math.random() * 6,     // atraso de animação
    }));
    setCandles(list);
  }, []);

  // Rola para o final do chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages, isLoading]);

  // Função para sintetizar sons com a Web Audio API
  const playSpellSound = (type: 'cast' | 'receive' | 'click') => {
    if (isMuted || typeof window === 'undefined') return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      if (type === 'cast') {
        // Sweep de feitiço varrendo alta frequência
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(350, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.4);
        
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else if (type === 'receive') {
        // Arpejo de sinos mágicos
        const now = ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // Dó5, Mi5, Sol5, Dó6
        
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.07);
          
          gain.gain.setValueAtTime(0.06, now + idx * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.25);
          
          osc.start(now + idx * 0.07);
          osc.stop(now + idx * 0.07 + 0.25);
        });
      } else if (type === 'click') {
        // Clique mágico sutil
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(280, ctx.currentTime);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.06);
      }
    } catch (error) {
      console.warn('Erro de áudio:', error);
    }
  };

  // Efeito de faísca ao enviar mensagem
  const triggerSpark = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setSparkPos({ x, y, active: true });
    setTimeout(() => {
      setSparkPos(prev => ({ ...prev, active: false }));
    }, 600);
  };

  // Função para enviar mensagem
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userText = textToSend;
    setInput('');
    playSpellSound('cast');

    // Cria a mensagem do usuário
    const userMsg: ChatMessage = {
      sender: 'user',
      text: userText,
      timestamp: new Date(),
    };

    // Atualiza mensagens localmente
    const updatedMsgs = [...currentMessages, userMsg];
    setChats(prev => ({ ...prev, [activeChar.id]: updatedMsgs }));
    setIsLoading(true);

    try {
      // Formata histórico no padrão Gemini (MessageContent[])
      // Pega as mensagens anteriores (pulando a última recém-criada)
      const chatHistory = currentMessages.map(msg => ({
        role: msg.sender === 'user' ? ('user' as const) : ('model' as const),
        parts: [{ text: msg.text }],
      }));

      // Chama a rota de API do chat
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userText,
          history: chatHistory,
          systemInstruction: activeChar.prompt,
        }),
      });

      if (!res.ok) {
        throw new Error('Falha no feitiço de comunicação.');
      }

      const data = await res.json();
      const botResponse = data.response || '✨ *Um silêncio mágico consome o ar...* Tente novamente.';

      // Adiciona resposta do bot
      const botMsg: ChatMessage = {
        sender: 'bot',
        text: botResponse,
        timestamp: new Date(),
      };

      setChats(prev => ({ ...prev, [activeChar.id]: [...updatedMsgs, botMsg] }));
      playSpellSound('receive');
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        sender: 'bot',
        text: '✨ *Erros e maldições!* O fluxo de magia do Gemini foi interrompido. Verifique sua conexão e tente novamente.',
        timestamp: new Date(),
      };
      setChats(prev => ({ ...prev, [activeChar.id]: [...updatedMsgs, errorMsg] }));
    } finally {
      setIsLoading(false);
    }
  };

  // Limpa o chat do personagem ativo
  const handleClearChat = () => {
    playSpellSound('click');
    setChats(prev => ({ ...prev, [activeChar.id]: [] }));
  };

  // Formata a exibição do texto com markdown simples (*itálico*, **negrito**)
  const formatMessageText = (text: string) => {
    if (!text) return '';
    // Divide o texto com base em marcadores de negrito e itálico
    const regex = /(\*\*.*?\*\*|\*.*?\*)/g;
    const parts = text.split(regex);

    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-bold text-amber-300 drop-shadow-[0_0_8px_rgba(212,175,55,0.3)]">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={index} className="italic text-amber-100/90">{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  return (
    <div className="flex h-screen w-full bg-[#090807] text-[#f2e7dd] font-sans relative overflow-hidden">
      
      {/* Velas flutuantes no fundo */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
        {candles.map(c => (
          <div
            key={c.id}
            className="candle-container"
            style={{
              left: `${c.left}%`,
              top: `${c.top}%`,
              animationDelay: `${c.delay}s`,
            }}
          >
            <div className="candle" />
          </div>
        ))}
      </div>

      {/* Camada de partículas / brilho mágico em overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/10 via-transparent to-transparent pointer-events-none z-0" />

      {/* Container Principal */}
      <div className="flex w-full h-full z-10 relative">
        
        {/* Barra Lateral (Sidebar) */}
        <aside
          className={`
            fixed lg:static inset-y-0 left-0 w-80 bg-[#0f0b08]/95 lg:bg-[#0f0b08]/80
            border-r border-amber-900/30 backdrop-blur-md transition-all duration-300 ease-in-out
            flex flex-col z-30 lg:z-10
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}
        >
          {/* Logo e Cabeçalho */}
          <div className="p-6 border-b border-amber-900/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg className="w-8 h-8 text-amber-500 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              <div>
                <h1 className="magic-font-cinzel text-lg font-bold tracking-widest text-amber-500">CÁLICE IA</h1>
                <p className="text-xs text-amber-600/80 uppercase tracking-widest font-semibold">Conversas Mágicas</p>
              </div>
            </div>
            <button
              onClick={() => { playSpellSound('click'); setSidebarOpen(false); }}
              className="lg:hidden p-1 text-amber-600 hover:text-amber-400"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Lista de Personagens */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
            <h2 className="text-xs font-bold text-amber-600/60 uppercase tracking-wider pl-2 mb-2">Selecione o Bruxo</h2>
            {CHARACTERS.map(char => {
              const isActive = activeChar.id === char.id;
              return (
                <button
                  key={char.id}
                  onClick={() => {
                    playSpellSound('click');
                    setActiveChar(char);
                    setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-200 group
                    ${isActive
                      ? `bg-amber-950/20 ${char.colorTheme.border} ${char.colorTheme.glow} shadow-lg`
                      : 'bg-[#140e0a]/40 border-amber-950/20 hover:border-amber-900/30 hover:bg-[#1a120c]/40'
                    }
                  `}
                >
                  <div className={`
                    w-12 h-12 rounded-lg flex items-center justify-center text-2xl border transition-transform duration-300
                    ${isActive ? `${char.colorTheme.border} bg-amber-950/40 scale-105` : 'bg-amber-950/10 border-transparent group-hover:scale-105'}
                  `}>
                    {char.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`font-semibold text-sm tracking-wide transition-colors ${isActive ? 'text-amber-400 font-bold' : 'text-[#f2e7dd]'}`}>
                        {char.name}
                      </p>
                      {char.house !== 'Neutral' && (
                        <span className={`
                          text-[9px] px-1.5 py-0.5 rounded border uppercase tracking-wider font-extrabold
                          ${char.house === 'Gryffindor' ? 'text-red-300 border-red-900/50 bg-red-950/30' : 'text-emerald-300 border-emerald-900/50 bg-emerald-950/30'}
                        `}>
                          {char.house === 'Gryffindor' ? 'GRY' : 'SLY'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#b8a798] truncate">{char.role}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Spellbook e Ações Rápidas */}
          <div className="p-4 border-t border-amber-900/30 bg-[#0a0705]">
            <h3 className="text-xs font-bold text-amber-600/60 uppercase tracking-wider pl-2 mb-3 flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              Livro de Feitiços (Ações)
            </h3>
            <button
              onClick={() => handleSendMessage(activeChar.suggestedAction.text)}
              disabled={isLoading}
              className="w-full text-left flex items-center justify-between p-3 rounded-lg border border-amber-800/20 bg-amber-950/10 hover:bg-amber-950/20 text-amber-400 text-xs font-semibold group transition-all duration-200"
            >
              <span className="truncate pr-2">{activeChar.suggestedAction.label}</span>
              <svg className="w-4 h-4 text-amber-500 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </button>

            {/* Configurações básicas */}
            <div className="mt-4 pt-4 border-t border-amber-900/20 flex items-center justify-between">
              <button
                onClick={() => { playSpellSound('click'); setIsMuted(!isMuted); }}
                className="p-2 text-amber-600 hover:text-amber-400 rounded-lg hover:bg-amber-950/10 transition-colors"
                title={isMuted ? 'Ativar som' : 'Silenciar som'}
              >
                {isMuted ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                )}
              </button>

              <button
                onClick={handleClearChat}
                className="flex items-center gap-1.5 text-xs text-red-400/80 hover:text-red-400 hover:bg-red-950/10 px-2.5 py-1.5 rounded-lg border border-red-950/20 hover:border-red-900/30 transition-all duration-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Limpar
              </button>
            </div>
          </div>
        </aside>

        {/* Fundo escuro do drawer no mobile */}
        {sidebarOpen && (
          <div
            onClick={() => { playSpellSound('click'); setSidebarOpen(false); }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 lg:hidden"
          />
        )}

        {/* Área Principal do Chat */}
        <main className={`flex-1 flex flex-col h-full bg-gradient-to-b from-[#0c0806] to-[#060403]/90 relative z-10`}>
          
          {/* Cabeçalho do Chat */}
          <header className={`p-4 border-b border-amber-900/20 bg-[#0f0b08]/80 backdrop-blur-md flex items-center justify-between`}>
            <div className="flex items-center gap-3">
              <button
                onClick={() => { playSpellSound('click'); setSidebarOpen(true); }}
                className="lg:hidden p-2 text-amber-500 hover:bg-amber-950/20 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full border border-amber-500/20 flex items-center justify-center text-xl bg-amber-950/10">
                  {activeChar.avatar}
                </div>
                <div>
                  <h2 className="magic-font-cinzel text-base font-bold tracking-wider text-amber-400">
                    {activeChar.name}
                  </h2>
                  <p className="text-xs text-[#a28e7e] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping inline-block" />
                    {activeChar.status}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Indicador visual de Casa */}
            <div className="hidden sm:block">
              {activeChar.house !== 'Neutral' ? (
                <div className={`
                  px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider
                  ${activeChar.house === 'Gryffindor'
                    ? 'text-red-300 border-red-700/50 bg-red-950/40 shadow-[0_0_15px_rgba(116,0,1,0.2)]'
                    : 'text-emerald-300 border-emerald-700/50 bg-emerald-950/40 shadow-[0_0_15px_rgba(26,71,42,0.2)]'
                  }
                `}>
                  {activeChar.house}
                </div>
              ) : (
                <div className="px-3.5 py-1.5 rounded-full border border-amber-900/30 text-amber-500 bg-amber-950/30 text-xs font-bold uppercase tracking-wider">
                  Hogwarts
                </div>
              )}
            </div>
          </header>

          {/* Histórico do Chat */}
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
          >
            {currentMessages.length === 0 ? (
              // Mensagem de Boas-vindas Temática (Parchment Card)
              <div className="max-w-2xl mx-auto my-12 p-8 rounded-2xl border border-amber-500/20 bg-amber-950/5 backdrop-blur-md relative overflow-hidden magic-glow">
                {/* Detalhe Dourado de Canto */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-500/30 rounded-tl-xl" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-amber-500/30 rounded-tr-xl" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-amber-500/30 rounded-bl-xl" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-500/30 rounded-br-xl" />

                <div className="text-center space-y-6">
                  <div className="w-16 h-16 rounded-full bg-amber-950/20 border border-amber-500/30 flex items-center justify-center text-3xl mx-auto shadow-inner">
                    {activeChar.avatar}
                  </div>
                  <div>
                    <h3 className="magic-font-cinzel text-xl font-bold tracking-widest text-amber-400">
                      Sala Comum de {activeChar.name}
                    </h3>
                    <p className="text-xs text-amber-600/80 uppercase tracking-widest font-semibold mt-1">
                      {activeChar.role}
                    </p>
                  </div>
                  <p className="text-[#c7bcae] leading-relaxed italic text-sm md:text-base px-2">
                    "{activeChar.welcome}"
                  </p>
                  
                  {/* Sugestões de Início */}
                  <div className="pt-4 space-y-3">
                    <p className="text-xs text-amber-600/60 uppercase tracking-wider">Perguntas Recomendadas</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <button
                        onClick={() => handleSendMessage("Quem é você e qual é a sua história em Hogwarts?")}
                        className="px-4 py-2 text-xs rounded-full border border-amber-900/30 bg-[#120b08]/50 hover:bg-amber-950/15 hover:border-amber-500/40 text-amber-300 transition-all duration-200 cursor-pointer"
                      >
                        ⚡ "Quem é você?"
                      </button>
                      <button
                        onClick={() => handleSendMessage("Pode me contar uma história ou lenda secreta sobre o castelo?")}
                        className="px-4 py-2 text-xs rounded-full border border-amber-900/30 bg-[#120b08]/50 hover:bg-amber-950/15 hover:border-amber-500/40 text-amber-300 transition-all duration-200 cursor-pointer"
                      >
                        📖 "Lendas do Castelo"
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              // Listagem de Mensagens
              <div className="space-y-4 max-w-4xl mx-auto">
                {currentMessages.map((msg, index) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <div
                      key={index}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-[fadeIn_0.3s_ease-out]`}
                    >
                      <div className={`
                        max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 border backdrop-blur-md shadow-sm relative
                        ${isUser
                          ? 'bg-[#211710]/80 border-amber-600/30 text-amber-100 rounded-tr-none'
                          : `${activeChar.colorTheme.bubble} ${activeChar.colorTheme.border} rounded-tl-none`
                        }
                      `}>
                        {/* Avatar pequeno de cabeçalho nos balões */}
                        <div className="flex items-center gap-1.5 mb-1 text-[10px] font-bold uppercase tracking-wider text-amber-500/60">
                          <span>{isUser ? 'Você' : activeChar.name}</span>
                          <span>•</span>
                          <span className="text-[9px] font-normal text-amber-700/60">
                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        
                        {/* Texto com markdown customizado */}
                        <div className="text-sm md:text-base leading-relaxed break-words whitespace-pre-wrap">
                          {formatMessageText(msg.text)}
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {/* Indicador de Carregamento (IA digitando...) */}
                {isLoading && (
                  <div className="flex justify-start animate-[fadeIn_0.3s_ease-out]">
                    <div className={`
                      max-w-[75%] rounded-2xl p-4 border backdrop-blur-md
                      ${activeChar.colorTheme.bubble} ${activeChar.colorTheme.border} rounded-tl-none
                    `}>
                      <div className="flex items-center gap-1.5 mb-2 text-[10px] font-bold uppercase tracking-wider text-amber-500/60">
                        <span>{activeChar.name}</span>
                        <span>•</span>
                        <span className="text-[9px] font-normal text-amber-700/60">magia em progresso</span>
                      </div>
                      <div className="flex items-center gap-2 py-1 text-xs italic text-amber-400/70 font-semibold tracking-wide">
                        {/* Animação simples de sparkles ou bolinhas de poção */}
                        <div className="flex gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-[bounce_1s_infinite_100ms]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-[bounce_1s_infinite_200ms]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-[bounce_1s_infinite_300ms]" />
                        </div>
                        <span>Casting Spell...</span>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input do Chat */}
          <footer className="p-4 border-t border-amber-900/20 bg-[#0c0806]/95 backdrop-blur-md">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(input);
              }}
              className="max-w-4xl mx-auto flex items-center gap-3 relative"
            >
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Converse com ${activeChar.name}... (digite um feitiço!)`}
                  disabled={isLoading}
                  className="w-full bg-[#120b08]/80 text-[#f2e7dd] placeholder-amber-900/50 border border-amber-950 hover:border-amber-900/60 focus:border-amber-500/70 rounded-xl px-4 py-3.5 pr-12 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-all duration-200"
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-lg opacity-40 hover:opacity-90 cursor-default">
                  ⚡
                </div>
              </div>
              <button
                type="submit"
                onClick={triggerSpark}
                disabled={isLoading || !input.trim()}
                className={`
                  p-3.5 rounded-xl flex items-center justify-center transition-all duration-200 relative overflow-hidden cursor-pointer
                  ${isLoading || !input.trim()
                    ? 'bg-amber-950/20 text-amber-900/40 border border-transparent border-amber-950/40'
                    : 'bg-amber-500 text-amber-950 hover:bg-amber-400 active:scale-95 shadow-[0_0_15px_rgba(245,158,11,0.2)] border border-amber-500/50 font-bold'
                  }
                `}
              >
                {/* Ícone de Feitiço / Varinha */}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>

                {/* Efeito de faísca */}
                {sparkPos.active && (
                  <span
                    className="spark-effect"
                    style={{
                      left: sparkPos.x,
                      top: sparkPos.y,
                      backgroundColor: activeChar.colorTheme.sparkColor,
                      width: '20px',
                      height: '20px',
                    }}
                  />
                )}
              </button>
            </form>
            <p className="text-[10px] text-center text-amber-900/50 uppercase tracking-widest mt-2 font-semibold select-none">
              A magia reside no conhecimento • Next.js + Gemini API
            </p>
          </footer>

        </main>

      </div>
    </div>
  );
}
