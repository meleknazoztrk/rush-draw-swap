const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const os = require('os');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

// Yerel IP adresini tespit et
function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const LOCAL_IP = getLocalIp();

// Sunucu bilgisi endpoint'i (Arayüzde IP adresini göstermek için)
app.get('/api/info', (req, res) => {
  res.json({ localIp: LOCAL_IP, port: PORT });
});

// Zengin ve eğlenceli Türkçe kelime havuzu (150+ Çizilebilir Kelime)
const WORDS = [
  // Hayvanlar
  'Kedi', 'Köpek', 'Balık', 'Panda', 'Timsah', 'Tavşan', 'Fil', 'Zürafa', 'Maymun', 'Aslan',
  'Kaplumbağa', 'Penguen', 'Kelebek', 'Yunus', 'Arı', 'Karga', 'Ahtapot', 'Kanguru', 'Dinozor', 'Bukalemun',
  'Kirpi', 'Köstebek', 'Yarasa', 'Flamingo', 'Salyangoz', 'At', 'İnek', 'Horoz', 'Kurt', 'Sincap',
  
  // Nesneler & Eşyalar
  'Uçak', 'Piyano', 'Gitar', 'Gözlük', 'Roket', 'Telefon', 'Şapka', 'Ayakkabı', 'Saat', 'Bisiklet',
  'Kamera', 'Kitap', 'Sandalye', 'Mikrofon', 'Helikopter', 'Denizaltı', 'Lamba', 'Televizyon', 'Çekiç', 'Makas',
  'Şemsiye', 'Süpürge', 'Ayna', 'Yastık', 'Bavul', 'Kulaklık', 'Paten', 'Kaykay', 'Teleskop', 'Mıknatıs',
  'Pusula', 'Tarak', 'Diş Fırçası', 'El Feneri', 'Davul', 'Trompet', 'Bumerang', 'Mum', 'Anahtar', 'Kilit',
  
  // Yiyecekler & İçecekler
  'Dondurma', 'Pizza', 'Kahve', 'Mantı', 'Pasta', 'Karpuz', 'Muz', 'Elma', 'Çilek', 'Burger',
  'Patates Kızartması', 'Limon', 'Sosisli', 'Pancake', 'Donut', 'Avokado', 'Çikolata', 'Mısır', 'Havuç', 'Simit',
  'Lahmacun', 'Çaydanlık', 'Kola', 'Kek', 'Kruvason', 'Suşi', 'Ananas', 'Kiraz', 'Tavuk Döner', 'Köfte',
  
  // Doğa, Mekanlar & Çevre
  'Ağaç', 'Gemi', 'Güneş', 'Ev', 'Kardan Adam', 'Yıldız', 'Gökkuşağı', 'Kalp', 'Volkan', 'Şelale',
  'Çöl', 'Ada', 'Dağ', 'Ay', 'Bulut', 'Şimşek', 'Kale', 'Piramit', 'Köprü', 'Çadır',
  'Deniz Feneri', 'Rüzgar Gülü', 'Mağara', 'Iglo', 'Uzay İstasyonu', 'Kamp Ateşi', 'Göl', 'Orman', 'Çiçek', 'Mantar',
  
  // Karakterler, Meslekler & Eğlenceli Durumlar
  'Uzaylı', 'Zombi', 'Korsan', 'Hayalet', 'Sihirbaz', 'Robot', 'Süper Kahraman', 'Ninja', 'Aşçı', 'Doktor',
  'İtfaiyeci', 'Astronot', 'Dedektif', 'Kral', 'Palyaço', 'Vampir', 'Deniz Kızı', 'Mumya', 'Piyango', 'Kupa'
];

// Mod 1: Resmi Tamamla için 15 Hazır Vektörel Şablon
const TEMPLATES = [
  { id: 'butterfly', name: 'Kelebek' },
  { id: 'cat', name: 'Kedi Yüzü' },
  { id: 'house', name: 'Ev' },
  { id: 'guitar', name: 'Gitar' },
  { id: 'rocket', name: 'Roket' },
  { id: 'heart', name: 'Kalp' },
  { id: 'tree', name: 'Ağaç' },
  { id: 'skull', name: 'Kafatası' },
  { id: 'flower', name: 'Çiçek' },
  { id: 'car', name: 'Spor Araba' },
  { id: 'sun', name: 'Güneş' },
  { id: 'cup', name: 'Kupa Bardak' },
  { id: 'robot', name: 'Robot' },
  { id: 'fish', name: 'Balık' },
  { id: 'glasses', name: 'Gözlük' }
];

function getRandomWords(count) {
  const shuffled = [...WORDS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function getRandomTemplate() {
  return TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];
}

// 4 haneli rastgele oda kodu üret
function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/*
  rooms[code] = {
    code: string,
    hostId: string,
    totalRounds: number,
    drawTime: number,
    gameMode: 'classic' | 'complete' | 'coop',
    currentRound: number,
    status: 'lobby' | 'drawing' | 'guessing' | 'reveal' | 'complete_drawing' | 'complete_voting' | 'complete_reveal' | 'coop_phase1' | 'coop_phase2' | 'coop_reveal' | 'finished',
    players: [ { id, name, score } ],
    roundData: [],
    completeData: {
      template: { id, name },
      drawings: [ { id, playerId, drawing, votes: { voterId: score } } ]
    },
    coopData: {
      teams: [
        {
          teamId: string,
          word: string,
          playerA: { id, name },
          playerB: { id, name },
          playerC: { id, name } | null, // Tek sayıda oyuncu varsa joker
          drawingA: string | null,
          drawingFinal: string | null
        }
      ]
    },
    timer: NodeJS.Timeout | null,
    timeLeft: number
  }
*/
const rooms = {};

function getRoomOfSocket(socket) {
  for (const code in rooms) {
    if (rooms[code].players.some(p => p.id === socket.id)) {
      return rooms[code];
    }
  }
  return null;
}

const WHITE_PLACEHOLDER_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4//8/AAX+Av4N70a4AAAAAElFTkSuQmCC';

function clearRoomTimer(room) {
  if (room.timer) {
    clearTimeout(room.timer);
    clearInterval(room.timer);
    room.timer = null;
  }
}

function startCountdownTimer(room, durationSeconds, onComplete) {
  clearRoomTimer(room);
  const token = ++room.phaseToken;
  room.timeLeft = Math.max(0, parseInt(durationSeconds, 10) || 0);
  io.to(room.code).emit('timerTick', room.timeLeft);

  if (room.timeLeft <= 0) {
    onComplete(token);
    return;
  }

  function tick() {
    if (room.phaseToken !== token) return;
    room.timeLeft--;
    io.to(room.code).emit('timerTick', Math.max(0, room.timeLeft));

    if (room.timeLeft <= 0) {
      clearRoomTimer(room);
      onComplete(token);
    } else {
      room.timer = setTimeout(tick, 1000);
    }
  }

  room.timer = setTimeout(tick, 1000);
}

function collectDrawingsAndProceed(room, targetDrawerIds, nextPhaseFn) {
  clearRoomTimer(room);
  const token = ++room.phaseToken;
  room.collectingDrawings = true;

  // Sadece o aşamada aktif çizen oyunculara request_drawing gönder
  const uniqueIds = [...new Set(targetDrawerIds.filter(Boolean))];
  uniqueIds.forEach(id => {
    io.to(id).emit('request_drawing');
  });

  // Tüm çizimler 1.5 sn içinde gelmezse eksik olanları beyaz tuvalle tamamlayıp ilerle
  room.timer = setTimeout(() => {
    if (room.phaseToken !== token) return;
    room.collectingDrawings = false;
    nextPhaseFn();
  }, 1500);
}

// Oda durumu güncellemesini odaya yay
function broadcastRoomUpdate(room) {
  io.to(room.code).emit('roomUpdate', {
    code: room.code,
    hostId: room.hostId,
    totalRounds: room.totalRounds,
    drawTime: room.drawTime,
    gameMode: room.gameMode || 'classic',
    currentRound: room.currentRound,
    status: room.status,
    players: room.players.map(p => ({
      id: p.id,
      name: p.name,
      score: p.score,
      isHost: p.id === room.hostId
    }))
  });
}

// ========================================================
// 1. KLASİK MOD AKIŞI (Classic Rush)
// ========================================================

function startClassicDrawingPhase(room) {
  clearRoomTimer(room);
  room.status = 'drawing';
  room.collectingDrawings = false;

  const n = room.players.length;
  const shuffledPlayers = [...room.players].sort(() => Math.random() - 0.5);
  const words = getRandomWords(n);

  room.roundData = [];

  for (let i = 0; i < n; i++) {
    const drawer = shuffledPlayers[i];
    const guesser = shuffledPlayers[(i + 1) % n];

    room.roundData.push({
      drawerId: drawer.id,
      drawerName: drawer.name,
      word: words[i],
      drawing: null,
      guesserId: guesser.id,
      guesserName: guesser.name,
      guess: null,
      isCorrect: null
    });

    io.to(drawer.id).emit('drawingStart', {
      mode: 'classic',
      round: room.currentRound,
      totalRounds: room.totalRounds,
      word: words[i],
      duration: room.drawTime,
      partnerName: guesser.name
    });
  }

  broadcastRoomUpdate(room);

  startCountdownTimer(room, room.drawTime, () => {
    collectDrawingsAndProceed(
      room,
      room.roundData.map(d => d.drawerId),
      () => startClassicGuessingPhase(room)
    );
  });
}

function startClassicGuessingPhase(room) {
  clearRoomTimer(room);
  room.status = 'guessing';
  room.collectingDrawings = false;
  broadcastRoomUpdate(room);

  room.roundData.forEach(item => {
    if (!item.drawing) item.drawing = WHITE_PLACEHOLDER_PNG;

    io.to(item.guesserId).emit('guessingStart', {
      round: room.currentRound,
      totalRounds: room.totalRounds,
      drawing: item.drawing,
      artistName: item.drawerName,
      duration: 20
    });
  });

  startCountdownTimer(room, 20, () => {
    startClassicRevealPhase(room);
  });
}

function startClassicRevealPhase(room) {
  clearRoomTimer(room);
  room.status = 'reveal';
  room.collectingDrawings = false;

  room.roundData.forEach(item => {
    const cleanGuess = (item.guess || '').trim().toLocaleLowerCase('tr');
    const cleanTarget = (item.word || '').trim().toLocaleLowerCase('tr');

    const isCorrect = cleanGuess.length > 0 && cleanGuess === cleanTarget;
    item.isCorrect = isCorrect;

    if (isCorrect) {
      const guesser = room.players.find(p => p.id === item.guesserId);
      if (guesser) guesser.score += 100;

      const drawer = room.players.find(p => p.id === item.drawerId);
      if (drawer) drawer.score += 50;
    }
  });

  io.to(room.code).emit('revealStart', {
    round: room.currentRound,
    totalRounds: room.totalRounds,
    duration: 10,
    results: room.roundData.map(item => ({
      drawerName: item.drawerName,
      word: item.word,
      drawing: item.drawing || WHITE_PLACEHOLDER_PNG,
      guesserName: item.guesserName,
      guess: item.guess || '(Tahmin yapılmadı)',
      isCorrect: item.isCorrect
    })),
    leaderboard: [...room.players].sort((a, b) => b.score - a.score)
  });

  broadcastRoomUpdate(room);

  startCountdownTimer(room, 10, () => {
    proceedToNextStep(room);
  });
}

// ========================================================
// 2. MOD 1: RESMİ TAMAMLA (Half-to-Half & Kör Puanlama)
// ========================================================

function startCompleteDrawingPhase(room) {
  clearRoomTimer(room);
  room.status = 'complete_drawing';
  room.collectingDrawings = false;

  const selectedTemplate = getRandomTemplate();
  room.completeData = {
    template: selectedTemplate,
    drawings: []
  };

  io.to(room.code).emit('completeDrawingStart', {
    round: room.currentRound,
    totalRounds: room.totalRounds,
    template: selectedTemplate,
    duration: room.drawTime
  });

  broadcastRoomUpdate(room);

  startCountdownTimer(room, room.drawTime, () => {
    collectDrawingsAndProceed(
      room,
      room.players.map(p => p.id),
      () => startCompleteVotingPhase(room)
    );
  });
}

function startCompleteVotingPhase(room) {
  clearRoomTimer(room);
  room.status = 'complete_voting';
  room.collectingDrawings = false;
  broadcastRoomUpdate(room);

  // Eksik kalan oyuncular varsa beyaz tuval ata
  room.players.forEach(p => {
    if (!room.completeData.drawings.some(d => d.playerId === p.id)) {
      room.completeData.drawings.push({
        id: 'drawing_' + p.id.slice(0, 5),
        playerId: p.id,
        playerName: p.name,
        drawing: WHITE_PLACEHOLDER_PNG,
        votes: {}
      });
    }
  });

  // Çizimleri rastgele karıştır ve kör başlıklar ata (Anonim Eser #1, #2)
  const shuffledDrawings = [...room.completeData.drawings].sort(() => Math.random() - 0.5);
  room.completeData.drawings = shuffledDrawings;

  const publicDrawings = shuffledDrawings.map((d, index) => ({
    id: d.id,
    anonTitle: `Anonim Çizim #${index + 1}`,
    drawing: d.drawing || WHITE_PLACEHOLDER_PNG,
    authorId: d.playerId // İstemcide sadece "kendi çizimi mi?" kontrolü için
  }));

  io.to(room.code).emit('completeVotingStart', {
    round: room.currentRound,
    totalRounds: room.totalRounds,
    templateName: room.completeData.template.name,
    drawings: publicDrawings,
    duration: 25
  });

  startCountdownTimer(room, 25, () => {
    startCompleteRevealPhase(room);
  });
}

function startCompleteRevealPhase(room) {
  clearRoomTimer(room);
  room.status = 'complete_reveal';
  room.collectingDrawings = false;

  // Puanları hesapla: Her çizime verilen oyların toplamı / ortalaması
  const results = room.completeData.drawings.map((item, index) => {
    const voteScores = Object.values(item.votes || {});
    let avg = 0;
    let earnedPoints = 0;
    if (voteScores.length > 0) {
      const sum = voteScores.reduce((a, b) => a + b, 0);
      avg = Math.round((sum / voteScores.length) * 10) / 10;
      earnedPoints = Math.round(avg * 30); // Örn: 4.5 yıldız = 135 puan
    } else {
      earnedPoints = 50; // Katılım teselli puanı
    }

    const player = room.players.find(p => p.id === item.playerId);
    if (player) {
      player.score += earnedPoints;
    }

    return {
      anonTitle: `Anonim Çizim #${index + 1}`,
      authorName: item.playerName || (player ? player.name : 'Bilinmeyen'),
      drawing: item.drawing || WHITE_PLACEHOLDER_PNG,
      averageScore: avg,
      totalVotes: voteScores.length,
      earnedPoints
    };
  });

  // En yüksek puana göre sırala
  results.sort((a, b) => b.averageScore - a.averageScore);

  io.to(room.code).emit('completeRevealStart', {
    round: room.currentRound,
    totalRounds: room.totalRounds,
    duration: 10,
    templateName: room.completeData.template.name,
    results,
    leaderboard: [...room.players].sort((a, b) => b.score - a.score)
  });

  broadcastRoomUpdate(room);

  startCountdownTimer(room, 10, () => {
    proceedToNextStep(room);
  });
}

// ========================================================
// 3. MOD 2: EŞLİ YARIM ÇİZİM (Co-op Split)
// ========================================================

function startCoopPhase1(room) {
  clearRoomTimer(room);
  room.status = 'coop_phase1';
  room.collectingDrawings = false;

  // 2'şerli takımlara ayır
  const shuffledPlayers = [...room.players].sort(() => Math.random() - 0.5);
  const teams = [];
  const teamWords = getRandomWords(Math.ceil(shuffledPlayers.length / 2));

  let wordIdx = 0;
  for (let i = 0; i < shuffledPlayers.length; i += 2) {
    const pA = shuffledPlayers[i];
    const pB = shuffledPlayers[i + 1] || null;

    if (pB) {
      teams.push({
        teamId: 'team_' + i,
        word: teamWords[wordIdx++],
        playerA: { id: pA.id, name: pA.name },
        playerB: { id: pB.id, name: pB.name },
        playerC: null,
        drawingA: null,
        drawingFinal: null
      });
    } else {
      // Tek sayıda oyuncu varsa son takıma 3. kişi (joker / destek) olarak ekle
      if (teams.length > 0) {
        teams[teams.length - 1].playerC = { id: pA.id, name: pA.name };
      } else {
        // Tek kişi kaldıysa yalnız oynar
        teams.push({
          teamId: 'team_solo',
          word: teamWords[0] || 'Gemi',
          playerA: { id: pA.id, name: pA.name },
          playerB: { id: pA.id, name: pA.name },
          playerC: null,
          drawingA: null,
          drawingFinal: null
        });
      }
    }
  }

  room.coopData = { teams };

  // Her oyuncuya rolünü bildir
  teams.forEach(team => {
    // Oyuncu A: Sol yarıyı çizer
    io.to(team.playerA.id).emit('coopPhase1Start', {
      round: room.currentRound,
      totalRounds: room.totalRounds,
      word: team.word,
      role: 'drawer',
      side: 'left',
      partnerName: team.playerB ? team.playerB.name : 'Tek',
      duration: room.drawTime
    });

    // Oyuncu B: Bekler
    if (team.playerB && team.playerB.id !== team.playerA.id) {
      io.to(team.playerB.id).emit('coopPhase1Start', {
        round: room.currentRound,
        totalRounds: room.totalRounds,
        word: team.word,
        role: 'waiter',
        partnerName: team.playerA.name,
        duration: room.drawTime
      });
    }

    // Varsa 3. oyuncu da bekler
    if (team.playerC) {
      io.to(team.playerC.id).emit('coopPhase1Start', {
        round: room.currentRound,
        totalRounds: room.totalRounds,
        word: team.word,
        role: 'waiter',
        partnerName: team.playerA.name,
        duration: room.drawTime
      });
    }
  });

  broadcastRoomUpdate(room);

  startCountdownTimer(room, room.drawTime, () => {
    collectDrawingsAndProceed(
      room,
      room.coopData.teams.map(t => t.playerA.id),
      () => startCoopPhase2(room)
    );
  });
}

function startCoopPhase2(room) {
  clearRoomTimer(room);
  room.status = 'coop_phase2';
  room.collectingDrawings = false;
  broadcastRoomUpdate(room);

  room.coopData.teams.forEach(team => {
    if (!team.drawingA) team.drawingA = WHITE_PLACEHOLDER_PNG;
    const leftDrawing = team.drawingA;

    // Oyuncu B: Sağ yarıyı çizer (Sol yarı kilitli şablon gibi gelir)
    if (team.playerB) {
      io.to(team.playerB.id).emit('coopPhase2Start', {
        round: room.currentRound,
        totalRounds: room.totalRounds,
        word: team.word,
        role: 'drawer',
        side: 'right',
        leftDrawing: leftDrawing,
        partnerName: team.playerA.name,
        duration: room.drawTime
      });
    }

    // Oyuncu A: Bekler (tek kişilik takım değilse)
    if (!team.playerB || team.playerA.id !== team.playerB.id) {
      io.to(team.playerA.id).emit('coopPhase2Start', {
        round: room.currentRound,
        totalRounds: room.totalRounds,
        word: team.word,
        role: 'waiter',
        leftDrawing: leftDrawing,
        partnerName: team.playerB ? team.playerB.name : 'Partnerin',
        duration: room.drawTime
      });
    }

    if (team.playerC) {
      io.to(team.playerC.id).emit('coopPhase2Start', {
        round: room.currentRound,
        totalRounds: room.totalRounds,
        word: team.word,
        role: 'waiter',
        leftDrawing: leftDrawing,
        partnerName: team.playerB ? team.playerB.name : 'Partnerin',
        duration: room.drawTime
      });
    }
  });

  startCountdownTimer(room, room.drawTime, () => {
    const activePhase2Drawers = room.coopData.teams.map(t => (t.playerB ? t.playerB.id : t.playerA.id));
    collectDrawingsAndProceed(
      room,
      activePhase2Drawers,
      () => startCoopRevealPhase(room)
    );
  });
}

function startCoopRevealPhase(room) {
  clearRoomTimer(room);
  room.status = 'coop_reveal';
  room.collectingDrawings = false;

  // Her takımın tamamlanan eserine puan ekle (+100 puan her iki eşe)
  room.coopData.teams.forEach(team => {
    const pA = room.players.find(p => p.id === team.playerA.id);
    const pB = room.players.find(p => p.id === (team.playerB ? team.playerB.id : ''));
    const pC = team.playerC ? room.players.find(p => p.id === team.playerC.id) : null;

    if (pA) pA.score += 100;
    if (pB && pB.id !== (pA ? pA.id : '')) pB.score += 100;
    if (pC) pC.score += 100;
  });

  const results = room.coopData.teams.map(team => ({
    teamTitle: `${team.playerA.name} & ${team.playerB ? team.playerB.name : ''}${team.playerC ? ' & ' + team.playerC.name : ''} Ortak Eseri`,
    word: team.word,
    finalDrawing: team.drawingFinal || team.drawingA || WHITE_PLACEHOLDER_PNG
  }));

  io.to(room.code).emit('coopRevealStart', {
    round: room.currentRound,
    totalRounds: room.totalRounds,
    duration: 10,
    results,
    leaderboard: [...room.players].sort((a, b) => b.score - a.score)
  });

  broadcastRoomUpdate(room);

  startCountdownTimer(room, 10, () => {
    proceedToNextStep(room);
  });
}

// ========================================================
// ANA OYUN AKIŞI YÖNETİCİSİ
// ========================================================

function startRound(room) {
  clearRoomTimer(room);
  room.collectingDrawings = false;
  const mode = room.gameMode || 'classic';
  if (mode === 'complete') {
    startCompleteDrawingPhase(room);
  } else if (mode === 'coop') {
    startCoopPhase1(room);
  } else {
    startClassicDrawingPhase(room);
  }
}

function proceedToNextStep(room) {
  clearRoomTimer(room);
  room.collectingDrawings = false;
  if (room.currentRound < room.totalRounds) {
    room.currentRound++;
    startRound(room);
  } else {
    room.phaseToken++;
    room.status = 'finished';
    const podium = [...room.players].sort((a, b) => b.score - a.score);
    io.to(room.code).emit('gameOver', { podium });
    broadcastRoomUpdate(room);
  }
}

// ========================================================
// SOCKET.IO EVENTLERİ
// ========================================================

io.on('connection', (socket) => {
  // 1. Oda Oluşturma
  socket.on('createRoom', ({ name, rounds, drawTime, gameMode }) => {
    const cleanName = (name || '').trim() || `Oyuncu_${socket.id.slice(0, 4)}`;
    let code = generateRoomCode();
    while (rooms[code]) {
      code = generateRoomCode();
    }

    const room = {
      code,
      hostId: socket.id,
      totalRounds: parseInt(rounds) || 3,
      drawTime: parseInt(drawTime) || 15,
      gameMode: gameMode || 'classic',
      currentRound: 1,
      status: 'lobby',
      players: [{ id: socket.id, name: cleanName, score: 0 }],
      roundData: [],
      completeData: null,
      coopData: null,
      lobbyBoardHistory: [],
      timer: null,
      phaseToken: 0,
      collectingDrawings: false,
      timeLeft: 0
    };

    rooms[code] = room;
    socket.join(code);
    socket.emit('roomCreated', { code, isHost: true });
    socket.emit('lobby_board_sync', room.lobbyBoardHistory);
    broadcastRoomUpdate(room);
  });

  // 2. Odaya Katılma
  socket.on('joinRoom', ({ name, code }) => {
    const roomCode = (code || '').trim().toUpperCase();
    const room = rooms[roomCode];

    if (!room) {
      socket.emit('gameError', 'Oda bulunamadı! Lütfen kodu kontrol edin.');
      return;
    }

    if (room.status !== 'lobby') {
      socket.emit('gameError', 'Bu odada oyun çoktan başlamış!');
      return;
    }

    if (room.players.length >= 12) {
      socket.emit('gameError', 'Oda dolu (Maksimum 12 oyuncu)!');
      return;
    }

    const cleanName = (name || '').trim() || `Oyuncu_${socket.id.slice(0, 4)}`;
    room.players.push({ id: socket.id, name: cleanName, score: 0 });

    socket.join(roomCode);
    socket.emit('roomJoined', { code: roomCode, isHost: false });
    socket.emit('lobby_board_sync', room.lobbyBoardHistory || []);
    broadcastRoomUpdate(room);
  });

  // 3. Ayarları Güncelleme (Sadece Host)
  socket.on('updateRoomSettings', ({ rounds, drawTime, gameMode }) => {
    const room = getRoomOfSocket(socket);
    if (!room || room.hostId !== socket.id || room.status !== 'lobby') return;

    room.totalRounds = parseInt(rounds) || 3;
    room.drawTime = parseInt(drawTime) || 15;
    if (gameMode) room.gameMode = gameMode;
    broadcastRoomUpdate(room);
  });

  // 4. Oyunu Başlatma (Sadece Host)
  socket.on('startGame', () => {
    const room = getRoomOfSocket(socket);
    if (!room || room.hostId !== socket.id) return;

    if (room.players.length < 2) {
      socket.emit('gameError', 'Oyunu başlatmak için en az 2 oyuncu gereklidir!');
      return;
    }

    room.players.forEach(p => p.score = 0);
    room.currentRound = 1;
    room.lobbyBoardHistory = [];
    io.to(room.code).emit('lobby_clear');
    startRound(room);
  });

  // 5. Çizimi Gönderme (Tüm modlar için evrensel işleyici)
  function handleSubmitDrawing(dataUrl) {
    const room = getRoomOfSocket(socket);
    if (!room) return;

    const validDataUrl = (typeof dataUrl === 'string' && dataUrl.startsWith('data:image'))
      ? dataUrl
      : WHITE_PLACEHOLDER_PNG;

    // Mod 1: Klasik Rush
    if (room.status === 'drawing') {
      const item = room.roundData.find(d => d.drawerId === socket.id);
      if (!item) return;
      item.drawing = validDataUrl;

      const allSubmitted = room.roundData.every(d => d.drawing !== null);
      if (allSubmitted) {
        clearRoomTimer(room);
        room.collectingDrawings = false;
        startClassicGuessingPhase(room);
      }
    }
    // Mod 2: Resmi Tamamla (Complete)
    else if (room.status === 'complete_drawing') {
      if (!room.completeData) return;
      const player = room.players.find(p => p.id === socket.id);
      if (!player) return;

      const existing = room.completeData.drawings.find(d => d.playerId === socket.id);
      if (!existing) {
        room.completeData.drawings.push({
          id: 'drawing_' + socket.id.slice(0, 5),
          playerId: socket.id,
          playerName: player.name,
          drawing: validDataUrl,
          votes: {}
        });
      } else {
        existing.drawing = validDataUrl;
      }

      const activeSubmittedCount = room.players.filter(p =>
        room.completeData.drawings.some(d => d.playerId === p.id)
      ).length;

      if (activeSubmittedCount >= room.players.length) {
        clearRoomTimer(room);
        room.collectingDrawings = false;
        startCompleteVotingPhase(room);
      }
    }
    // Mod 3: Co-op Aşama 1 (Sadece Oyuncu A sol yarıyı gönderir)
    else if (room.status === 'coop_phase1') {
      if (!room.coopData) return;
      const team = room.coopData.teams.find(t => t.playerA.id === socket.id);
      if (!team) return;

      team.drawingA = validDataUrl;

      const allTeamsPhase1Done = room.coopData.teams.every(t => t.drawingA !== null);
      if (allTeamsPhase1Done) {
        clearRoomTimer(room);
        room.collectingDrawings = false;
        startCoopPhase2(room);
      }
    }
    // Mod 3: Co-op Aşama 2 (Sadece Oyuncu B final resmi gönderir; tek kişilik takımda A=B'dir)
    else if (room.status === 'coop_phase2') {
      if (!room.coopData) return;
      const team = room.coopData.teams.find(t =>
        (t.playerB ? t.playerB.id === socket.id : t.playerA.id === socket.id)
      );
      if (!team) return;

      team.drawingFinal = validDataUrl;

      const allTeamsPhase2Done = room.coopData.teams.every(t => t.drawingFinal !== null);
      if (allTeamsPhase2Done) {
        clearRoomTimer(room);
        room.collectingDrawings = false;
        startCoopRevealPhase(room);
      }
    }
  }

  socket.on('submit_drawing', handleSubmitDrawing);
  socket.on('submitDrawing', handleSubmitDrawing);

  // 6. Tahmin Gönderme (Klasik Mod)
  socket.on('submitGuess', (guess) => {
    const room = getRoomOfSocket(socket);
    if (!room || room.status !== 'guessing') return;

    const item = room.roundData.find(d => d.guesserId === socket.id);
    if (item && item.guess === null) {
      item.guess = (guess || '').trim();
      socket.emit('guessReceived', { message: 'Tahminin kaydedildi! Diğer oyuncular bekleniyor...' });
    }

    const allGuessed = room.roundData.every(d => d.guess !== null);
    if (allGuessed) {
      clearRoomTimer(room);
      startClassicRevealPhase(room);
    }
  });

  // 7. Kör Oy Gönderme (Resmi Tamamla Modu)
  socket.on('submitCompleteVote', ({ drawingId, score }) => {
    const room = getRoomOfSocket(socket);
    if (!room || room.status !== 'complete_voting' || !room.completeData) return;

    const targetDrawing = room.completeData.drawings.find(d => d.id === drawingId);
    if (targetDrawing && targetDrawing.playerId !== socket.id) {
      const sanitizedScore = Math.min(5, Math.max(1, parseInt(score) || 3));
      targetDrawing.votes[socket.id] = sanitizedScore;
      socket.emit('voteRecorded', { drawingId, score: sanitizedScore });
    }

    // Herkes kendine ait olmayan tüm çizimleri oyladı mı?
    const totalRequiredVotes = room.players.length * (room.players.length - 1);
    let currentTotalVotes = 0;
    room.completeData.drawings.forEach(d => {
      currentTotalVotes += Object.keys(d.votes).length;
    });

    if (totalRequiredVotes > 0 && currentTotalVotes >= totalRequiredVotes) {
      clearRoomTimer(room);
      startCompleteRevealPhase(room);
    }
  });

  // 8. Resim Sergisini / Oylamayı Hemen Atla (Skip)
  socket.on('skipReveal', () => {
    const room = getRoomOfSocket(socket);
    if (!room) return;

    if (room.status === 'reveal' || room.status === 'complete_reveal' || room.status === 'coop_reveal') {
      clearRoomTimer(room);
      room.phaseToken++;
      proceedToNextStep(room);
    } else if (room.status === 'complete_voting') {
      clearRoomTimer(room);
      room.phaseToken++;
      startCompleteRevealPhase(room);
    }
  });

  // 9. Lobiye Dönüş
  socket.on('returnToLobby', () => {
    const room = getRoomOfSocket(socket);
    if (!room) return;

    clearRoomTimer(room);
    room.phaseToken++;
    room.collectingDrawings = false;
    room.status = 'lobby';
    room.currentRound = 1;
    room.players.forEach(p => p.score = 0);
    room.roundData = [];
    room.completeData = null;
    room.coopData = null;
    room.lobbyBoardHistory = [];
    io.to(room.code).emit('lobby_clear');
    broadcastRoomUpdate(room);
    io.to(room.code).emit('lobbyReturned');
  });

  // 9.5. Lobi Ortak Kara Tahta (Shared Chalkboard) Eventleri
  socket.on('lobby_draw', (stroke) => {
    const room = getRoomOfSocket(socket);
    if (!room || room.status !== 'lobby') return;
    if (!stroke || typeof stroke.x0 !== 'number' || typeof stroke.y0 !== 'number' || typeof stroke.x1 !== 'number' || typeof stroke.y1 !== 'number') return;

    const player = room.players.find(p => p.id === socket.id);
    const payload = {
      x0: stroke.x0,
      y0: stroke.y0,
      x1: stroke.x1,
      y1: stroke.y1,
      color: typeof stroke.color === 'string' ? stroke.color : '#F8F9FA',
      size: Math.min(40, Math.max(1, Number(stroke.size) || 5)),
      isEraser: Boolean(stroke.isEraser),
      playerId: socket.id,
      playerName: player ? player.name : 'Oyuncu'
    };

    if (!Array.isArray(room.lobbyBoardHistory)) {
      room.lobbyBoardHistory = [];
    }
    // Bellek taşmasını önlemek için makul üst sınır (son 8000 segment)
    if (room.lobbyBoardHistory.length >= 8000) {
      room.lobbyBoardHistory.shift();
    }
    room.lobbyBoardHistory.push({
      x0: payload.x0,
      y0: payload.y0,
      x1: payload.x1,
      y1: payload.y1,
      color: payload.color,
      size: payload.size,
      isEraser: payload.isEraser
    });

    socket.to(room.code).emit('lobby_draw', payload);
  });

  socket.on('lobby_cursor_hide', () => {
    const room = getRoomOfSocket(socket);
    if (!room || room.status !== 'lobby') return;
    socket.to(room.code).emit('lobby_cursor_hide', { playerId: socket.id });
  });

  socket.on('lobby_clear', () => {
    const room = getRoomOfSocket(socket);
    if (!room || room.status !== 'lobby') return;
    // Sadece Host tahtayı tamamen temizleyebilir
    if (room.hostId !== socket.id) return;

    room.lobbyBoardHistory = [];
    io.to(room.code).emit('lobby_clear');
  });

  // 10. İstenmeyen Kişiyi Odadan Atma (Kick) - Sadece Host
  socket.on('kickPlayer', (targetPlayerId) => {
    const room = getRoomOfSocket(socket);
    if (!room || room.hostId !== socket.id) return;
    if (targetPlayerId === socket.id) return;

    const kickedPlayer = room.players.find(p => p.id === targetPlayerId);
    if (!kickedPlayer) return;

    room.players = room.players.filter(p => p.id !== targetPlayerId);

    const targetSocket = io.sockets.sockets.get(targetPlayerId);
    if (targetSocket) {
      targetSocket.leave(room.code);
      targetSocket.emit('kickedFromRoom', 'Oda kurucusu tarafından odadan çıkarıldınız.');
    }

    io.to(room.code).emit('lobby_cursor_hide', { playerId: targetPlayerId });
    io.to(room.code).emit('playerLeft', {
      name: kickedPlayer.name,
      remainingCount: room.players.length
    });

    broadcastRoomUpdate(room);
  });

  // 11. Bağlantı Kopması
  socket.on('disconnect', () => {
    const room = getRoomOfSocket(socket);
    if (!room) return;

    const leavingPlayer = room.players.find(p => p.id === socket.id);
    room.players = room.players.filter(p => p.id !== socket.id);

    if (room.players.length === 0) {
      clearRoomTimer(room);
      delete rooms[room.code];
      return;
    }

    if (room.hostId === socket.id) {
      room.hostId = room.players[0].id;
    }

    io.to(room.code).emit('lobby_cursor_hide', { playerId: socket.id });
    io.to(room.code).emit('playerLeft', {
      name: leavingPlayer ? leavingPlayer.name : 'Bir oyuncu',
      remainingCount: room.players.length
    });

    if (room.status !== 'lobby' && room.players.length < 2) {
      clearRoomTimer(room);
      room.phaseToken++;
      room.collectingDrawings = false;
      room.status = 'lobby';
      room.roundData = [];
      room.completeData = null;
      room.coopData = null;
      room.lobbyBoardHistory = [];
      io.to(room.code).emit('lobby_clear');
      io.to(room.code).emit('gameError', 'Oyuncu sayısı 2\'nin altına düştüğü için oyun lobiye döndürüldü.');
    }

    broadcastRoomUpdate(room);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`=================================================`);
  console.log(`⚡ Rush Draw Swap Sunucusu Aktif!`);
  console.log(`📡 Yerel Bilgisayar: http://localhost:${PORT}`);
  console.log(`🏠 Aynı Ağdaki Arkadaşların: http://${LOCAL_IP}:${PORT}`);
  console.log(`=================================================`);
});
