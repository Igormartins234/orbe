import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { Accelerometer } from 'expo-sensors';

// --- Constantes do Jogo ---
const { width, height } = Dimensions.get('window');
const PLAYER_SIZE = 45;
const ORB_SIZE = 25;
const PENALTY_ORB_SIZE = 35;
const POWERUP_ORB_SIZE = 30;

// --- Funções Auxiliares ---
const generateRandomPosition = (size: number) => {
  return {
    x: Math.random() * (width - size),
    y: Math.random() * (height - size),
  };
};

// --- Tipos e Interfaces ---
export interface CosmicEscapeProps {
  gameActive: boolean;
  onScoreUpdate: (newScore: number) => void;
  onLifeUpdate: (newLives: number) => void;
  onLevelUp: (newLevel: number) => void;
  onGameOver: () => void;
  resetTrigger: number;
}

// --- Componente Principal do Jogo ---
export default function CosmicEscapeGame({
  gameActive,
  onScoreUpdate,
  onLifeUpdate,
  onLevelUp,
  onGameOver,
  resetTrigger,
}: CosmicEscapeProps) {

  // --- Estados do Jogo ---
  const [accelerometerData, setAccelerometerData] = useState({ x: 0, y: 0, z: 0 });
  const [playerPosition, setPlayerPosition] = useState({ x: width / 2, y: height / 2 });
  const [pointOrbs, setPointOrbs] = useState([generateRandomPosition(ORB_SIZE)]);
  const [penaltyOrbs, setPenaltyOrbs] = useState<{pos: {x: number, y: number}, dir: {x: number, y: number}}[]>([]);
  const [powerUpOrb, setPowerUpOrb] = useState<{pos: {x: number, y: number} | null}>({ pos: null });
  
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [isInvincible, setIsInvincible] = useState(false);

  // --- Efeitos (Hooks) ---

  // Efeito para resetar o jogo a partir do componente pai
  useEffect(() => {
    setPlayerPosition({ x: width / 2, y: height / 2 });
    setPointOrbs([generateRandomPosition(ORB_SIZE)]);
    setPenaltyOrbs([]);
    setPowerUpOrb({ pos: null });
    setLevel(1);
    setScore(0);
    setLives(3);
    setIsInvincible(false);
    onScoreUpdate(0);
    onLifeUpdate(3);
    onLevelUp(1);
  }, [resetTrigger]);

  // Listener do Acelerômetro
  useEffect(() => {
    if (!gameActive) {
      Accelerometer.removeAllListeners();
      return;
    }
    Accelerometer.setUpdateInterval(16);
    const subscription = Accelerometer.addListener(data => setAccelerometerData(data));
    return () => subscription.remove();
  }, [gameActive]);

  // ==================================================================
  // ===== INÍCIO DA CORREÇÃO: MOVIMENTO DO JOGADOR =====
  // ==================================================================
  useEffect(() => {
    if (!gameActive) return; // Pausa o movimento se o jogo não estiver ativo

    // Horizontal: Usando a lógica do seu código original que funciona perfeitamente.
    let newX = playerPosition.x + accelerometerData.x * -15; 
    
    // Vertical: Usando a lógica de sensibilidade assimétrica para compensar a gravidade.
    const sensitivityY = accelerometerData.y < 0 ? 35 : 15; 
    let newY = playerPosition.y + accelerometerData.y * sensitivityY;

    // Limites da tela (usando o PLAYER_SIZE correto deste componente)
    newX = Math.max(0, Math.min(width - PLAYER_SIZE, newX));
    newY = Math.max(0, Math.min(height - PLAYER_SIZE, newY));

    setPlayerPosition({ x: newX, y: newY });
  }, [accelerometerData, gameActive]);
  // ==================================================================
  // ===== FIM DA CORREÇÃO =====
  // ==================================================================

  // Movimento dos Orbes de Penalidade
  useEffect(() => {
      if (!gameActive) return;

      const intervalId = setInterval(() => {
          setPenaltyOrbs(orbs => 
              orbs.map(orb => {
                  let newX = orb.pos.x + orb.dir.x * (2 + level * 0.5);
                  let newY = orb.pos.y + orb.dir.y * (2 + level * 0.5);
                  
                  if (newX <= 0 || newX >= width - PENALTY_ORB_SIZE) orb.dir.x *= -1;
                  if (newY <= 0 || newY >= height - PENALTY_ORB_SIZE) orb.dir.y *= -1;

                  return { ...orb, pos: { x: newX, y: newY } };
              })
          );
      }, 50);

      return () => clearInterval(intervalId);
  }, [gameActive, level]);


  // Lógica de Colisão
  useEffect(() => {
    if (!gameActive) return;
    
    const playerCenter = { x: playerPosition.x + PLAYER_SIZE / 2, y: playerPosition.y + PLAYER_SIZE / 2 };

    // Colisão com Orbes de Ponto
    pointOrbs.forEach((orb, index) => {
        const orbCenter = { x: orb.x + ORB_SIZE / 2, y: orb.y + ORB_SIZE / 2 };
        const distance = Math.hypot(playerCenter.x - orbCenter.x, playerCenter.y - orbCenter.y);
        
        if (distance < (PLAYER_SIZE / 2) + (ORB_SIZE / 2)) {
            const newScore = score + 1;
            setScore(newScore);
            onScoreUpdate(newScore);

            if (newScore % 5 === 0) {
                const newLevel = level + 1;
                setLevel(newLevel);
                onLevelUp(newLevel);
                setPointOrbs(prev => [...prev.filter((_, i) => i !== index), generateRandomPosition(ORB_SIZE)]);
                setPenaltyOrbs(prev => [...prev, { pos: generateRandomPosition(PENALTY_ORB_SIZE), dir: { x: Math.random() > 0.5 ? 1 : -1, y: Math.random() > 0.5 ? 1 : -1 } }]);
                
                if (Math.random() > 0.6) {
                    setPowerUpOrb({ pos: generateRandomPosition(POWERUP_ORB_SIZE) });
                }

            } else {
                 setPointOrbs(prev => prev.map((o, i) => i === index ? generateRandomPosition(ORB_SIZE) : o));
            }
        }
    });

    // Colisão com Orbes de Penalidade
    if (!isInvincible) {
        penaltyOrbs.forEach(orb => {
            const orbCenter = { x: orb.pos.x + PENALTY_ORB_SIZE / 2, y: orb.pos.y + PENALTY_ORB_SIZE / 2 };
            const distance = Math.hypot(playerCenter.x - orbCenter.x, playerCenter.y - orbCenter.y);

            if (distance < (PLAYER_SIZE / 2) + (PENALTY_ORB_SIZE / 2)) {
                const newLives = lives - 1;
                setLives(newLives);
                onLifeUpdate(newLives);
                setIsInvincible(true);
                setTimeout(() => setIsInvincible(false), 1500);

                if (newLives <= 0) {
                    onGameOver();
                }
            }
        });
    }

    // Colisão com Power-up
    if (powerUpOrb.pos) {
        const orbCenter = { x: powerUpOrb.pos.x + POWERUP_ORB_SIZE / 2, y: powerUpOrb.pos.y + POWERUP_ORB_SIZE / 2 };
        const distance = Math.hypot(playerCenter.x - orbCenter.x, playerCenter.y - orbCenter.y);

        if (distance < (PLAYER_SIZE / 2) + (POWERUP_ORB_SIZE / 2)) {
            setPowerUpOrb({ pos: null });
            setIsInvincible(true);
            setTimeout(() => setIsInvincible(false), 5000);
        }
    }
  }, [playerPosition, gameActive, isInvincible]);


  // --- Renderização ---
  return (
    <View style={styles.container}>
      {pointOrbs.map((orb, index) => (
        <View key={`point-${index}`} style={[styles.orb, { left: orb.x, top: orb.y }]} />
      ))}
      
      {penaltyOrbs.map((orb, index) => (
        <View key={`penalty-${index}`} style={[styles.penaltyOrb, { left: orb.pos.x, top: orb.pos.y }]} />
      ))}

      {powerUpOrb.pos && (
         <View style={[styles.powerUpOrb, { left: powerUpOrb.pos.x, top: powerUpOrb.pos.y }]} />
      )}

      <View
        style={[
          styles.player,
          { left: playerPosition.x, top: playerPosition.y },
          isInvincible && styles.playerInvincible
        ]}
      />
    </View>
  );
}

// --- Estilos ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  player: {
    position: 'absolute',
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    borderRadius: PLAYER_SIZE / 2,
    backgroundColor: '#00BFFF', // Azul (Nave)
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  playerInvincible: {
    backgroundColor: '#FFFFFF',
    borderColor: '#00BFFF',
    opacity: 0.7,
  },
  orb: {
    position: 'absolute',
    width: ORB_SIZE,
    height: ORB_SIZE,
    borderRadius: ORB_SIZE / 2,
    backgroundColor: '#FFD700', // Amarelo (Energia/Ponto)
  },
  penaltyOrb: {
      position: 'absolute',
      width: PENALTY_ORB_SIZE,
      height: PENALTY_ORB_SIZE,
      borderRadius: 8,
      backgroundColor: '#DC143C', // Vermelho (Asteroide/Perigo)
      transform: [{ rotate: '45deg' }]
  },
  powerUpOrb: {
      position: 'absolute',
      width: POWERUP_ORB_SIZE,
      height: POWERUP_ORB_SIZE,
      borderRadius: POWERUP_ORB_SIZE / 2,
      backgroundColor: '#7B68EE', // Roxo (Escudo/Power-Up)
      borderWidth: 4,
      borderColor: '#FFFFFF',
  }
});