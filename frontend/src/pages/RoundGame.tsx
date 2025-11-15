import {useCallback, useEffect, useState, useRef} from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import type { Round, TapResponse } from '../types/api';
import { Layout } from '../components/Layout';
import gooseSvg from '../assets/goose.svg';
import './RoundGame.css';
import './RoundResults.css';

export function RoundGame() {
  const { id } = useParams<{ id: string }>();
  const [round, setRound] = useState<Round | null>(null);
  const [myScore, setMyScore] = useState(0);
  const [, setTotalTaps] = useState(0);
  const [, setTotalScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [tapping, setTapping] = useState(false);
  const [error, setError] = useState('');
  const loadedIdRef = useRef<string | null>(null);

  const loadRound = useCallback(async (roundId: string) => {
    try {
      const data = await apiClient.getRound(roundId);
      setRound(data);
      setTotalTaps(data.totalTaps);
      setTotalScore(data.totalScore);
      setMyScore(data.myScore);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки раунда');
      if (loadedIdRef.current === roundId) {
        loadedIdRef.current = null;
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!id) return;
    
    if (loadedIdRef.current === id) return;
    
    loadedIdRef.current = id;
    setLoading(true);
    loadRound(id);
  }, [loadRound, id]);

  useEffect(() => {
    if (!round) return;

    if (round.status === 'finished') {
      return;
    }

    const updateTimer = () => {
      if (!round) return;

      const now = new Date().getTime();
      let targetTime: number;

      if (round.status === 'cooldown') {
        targetTime = new Date(round.startDate).getTime();
      } else if (round.status === 'active') {
        targetTime = new Date(round.endDate).getTime();
      } else {
        return;
      }

      const diff = targetTime - now;

      if (diff <= 0) {
        if (id) {
          loadRound(id);
        }
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
    };

    updateTimer();
    const timerInterval = setInterval(updateTimer, 1000);
    return () => clearInterval(timerInterval);
  }, [loadRound, round, id]);

  const handleTap = async () => {
    if (!id || round?.status !== 'active' || tapping) return;

    setTapping(true);
    setError('');

    try {
      const result: TapResponse = await apiClient.tap(id);
      setMyScore(result.score);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка тапа');
    } finally {
      setTapping(false);
    }
  };

  if (loading) {
    return (
      <Layout pageTitle="Раунды">
        <div className="loading">Загрузка...</div>
      </Layout>
    );
  }

  if (!round) {
    return (
      <Layout pageTitle="Раунды">
        <div className="error">Раунд не найден</div>
      </Layout>
    );
  }

  if (round.status === 'cooldown') {
    return (
      <Layout pageTitle="Cooldown">
        <div className="round-game-content">
          <img src={gooseSvg} alt="Goose" className="goose-image" />
          <div className="status-message">Cooldown</div>
          <div className="timer">до начала раунда {timeLeft}</div>
          <Link to="/" className="back-link">
            Вернуться к списку раундов
          </Link>
        </div>
      </Layout>
    );
  }

  if (round.status === 'finished') {
    return (
      <Layout pageTitle="Раунд завершен" contentClassName="results-page">
        <div className="round-results-content">
          <img src={gooseSvg} alt="Goose" className="goose-image" />
          <h1>Раунд завершен</h1>

          <div className="statistics">
            <div className="stat-row">
              <span>Всего</span>
              <span className="stat-value">{round.totalScore}</span>
            </div>

            {round.winner && (
              <div className="stat-row winner">
                <span>Победитель - {round.winner.username}</span>
                <span className="stat-value">{round.winner.score}</span>
              </div>
            )}

            <div className="stat-row">
              <span>Мои очки</span>
              <span className="stat-value">{round.myScore}</span>
            </div>
          </div>

          <Link to="/" className="back-link">
            Вернуться к списку раундов
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout pageTitle="Раунды">
      <div className="round-game-content">
        <img
          src={gooseSvg}
          alt="Goose"
          className={`goose-image ${tapping ? 'tapping' : ''}`}
          onClick={handleTap}
        />
        <div className="status-message">Раунд активен!</div>
        <div className="timer">До конца осталось: {timeLeft}</div>
        <div className="score">Мои очки - {myScore}</div>
        {error && <div className="error">{error}</div>}
        <Link to="/" className="back-link">
          Вернуться к списку раундов
        </Link>
      </div>
    </Layout>
  );
}
