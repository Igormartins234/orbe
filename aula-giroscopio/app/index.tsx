import React, { useState, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, StatusBar, SafeAreaView } from 'react-native';
import CosmicEscapeGame from '../components/OrbFlutuante'; // Ajuste o caminho se necessário

type GameStatus = 'waiting' | 'playing' | 'gameOver';

export default function Index() {
  // --- Estados da Interface ---
  const [gameStatus, setGameStatus] = useState<GameStatus>('waiting');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [resetTrigger, setResetTrigger] = useState(0);

  // --- Funções de Callback para o Jogo ---
  const handleScoreUpdate = useCallback((newScore: number) => {
    setScore(newScore);
  }, []);

  const handleLifeUpdate = useCallback((newLives: number) => {
    setLives(newLives);
  }, []);

  const handleLevelUp = useCallback((newLevel: number) => {
    setLevel(newLevel);
  }, []);

  const handleGameOver = useCallback(() => {
    setGameStatus('gameOver');
  }, []);

  // --- Funções de Controle do Jogo ---
  const startGame = () => {
    setScore(0);
    setLives(3);
    setLevel(1);
    setResetTrigger(prev => prev + 1);
    setGameStatus('playing');
  };

  // --- Renderização Condicional da UI ---

  // Tela de Início ou Fim de Jogo (usam o mesmo container para centralizar)
  if (gameStatus === 'waiting' || gameStatus === 'gameOver') {
    return (
      <View style={styles.menuContainer}>
        <StatusBar barStyle="light-content" />
        {gameStatus === 'waiting' ? (
          <>
            <Text style={styles.title}>A Fuga Cósmica</Text>
            <Text style={styles.instructions}>Incline o dispositivo para mover a nave. Desvie dos asteroides vermelhos e colete a energia amarela.</Text>
            <TouchableOpacity style={styles.button} onPress={startGame}>
              <Text style={styles.buttonText}>Iniciar Jogo</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.title}>Fim de Jogo</Text>
            <Text style={styles.finalScoreText}>Sua pontuação final foi:</Text>
            <Text style={styles.finalScoreValue}>{score}</Text>
            <TouchableOpacity style={styles.button} onPress={startGame}>
              <Text style={styles.buttonText}>Jogar Novamente</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    );
  }

  // Tela Principal do Jogo (Ativo)
  return (
    // Usa um container diferente que preenche a tela sem centralizar o conteúdo
    <SafeAreaView style={styles.gameContainer}>
      <StatusBar barStyle="light-content" hidden />
      
      <CosmicEscapeGame
        gameActive={gameStatus === 'playing'}
        onScoreUpdate={handleScoreUpdate}
        onLifeUpdate={handleLifeUpdate}
        onLevelUp={handleLevelUp}
        onGameOver={handleGameOver}
        resetTrigger={resetTrigger}
      />
      
      <View style={styles.hudContainer}>
        <Text style={styles.hudText}>Pontos: {score}</Text>
        <Text style={styles.hudText}>Nível: {level}</Text>
        <Text style={styles.hudText}>Vidas: {lives}</Text>
      </View>
    </SafeAreaView>
  );
}

// --- Estilos ---
const styles = StyleSheet.create({
  // Estilo para as telas de menu que precisam de conteúdo centralizado
  menuContainer: {
    flex: 1,
    backgroundColor: '#0c0a1e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Estilo para a tela do jogo que precisa preencher o espaço sem alterar o layout
  gameContainer: {
    flex: 1,
    backgroundColor: '#0c0a1e',
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textShadowColor: 'rgba(123, 104, 238, 0.75)',
    textShadowOffset: { width: -2, height: 2 },
    textShadowRadius: 10,
  },
  instructions: {
    fontSize: 18,
    color: '#ccc',
    textAlign: 'center',
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#7B68EE',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#fff',
  },
  buttonText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  finalScoreText: {
    fontSize: 24,
    color: '#ccc',
    marginBottom: 10,
  },
  finalScoreValue: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 50,
  },
  hudContainer: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  hudText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
});