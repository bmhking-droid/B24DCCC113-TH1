import React, { useState, useEffect } from 'react';
import { Button, Input, Card, Row, Col, message, Tag, Space, Divider } from 'antd';
import { DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import styles from './styles.less';

interface GuessRecord {
  attempt: number;
  guess: number;
  feedback: string;
}

const GuessNumber: React.FC = () => {
  const [randomNumber, setRandomNumber] = useState<number>(0);
  const [inputValue, setInputValue] = useState<string>('');
  const [attempts, setAttempts] = useState<number>(0);
  const [maxAttempts] = useState<number>(10);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [gameWon, setGameWon] = useState<boolean>(false);
  const [guessRecords, setGuessRecords] = useState<GuessRecord[]>([]);

  // Initialize game
  useEffect(() => {
    startNewGame();
  }, []);

  const startNewGame = () => {
    const newRandomNumber = Math.floor(Math.random() * 100) + 1;
    setRandomNumber(newRandomNumber);
    setInputValue('');
    setAttempts(0);
    setGameOver(false);
    setGameWon(false);
    setGuessRecords([]);
  };

  const handleGuess = () => {
    if (!inputValue.trim()) {
      message.warning('Vui lòng nhập một số!');
      return;
    }

    const guess = parseInt(inputValue, 10);

    // Validate input
    if (isNaN(guess) || guess < 1 || guess > 100) {
      message.error('Vui lòng nhập một số từ 1 đến 100!');
      return;
    }

    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    let feedback = '';
    if (guess < randomNumber) {
      feedback = 'Bạn đoán quá thấp!';
    } else if (guess > randomNumber) {
      feedback = 'Bạn đoán quá cao!';
    } else {
      feedback = 'Chúc mừng! Bạn đã đoán đúng!';
      setGameWon(true);
      setGameOver(true);
      message.success('🎉 Bạn đã thắng!');
    }

    const newRecord: GuessRecord = {
      attempt: newAttempts,
      guess,
      feedback,
    };

    setGuessRecords([...guessRecords, newRecord]);
    setInputValue('');

    // Check if player ran out of attempts
    if (newAttempts >= maxAttempts && !gameWon && guess !== randomNumber) {
      setGameOver(true);
      message.error(`Bạn đã hết lượt! Số đúng là ${randomNumber}.`);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !gameOver) {
      handleGuess();
    }
  };

  const handleClear = () => {
    setGuessRecords([]);
    setInputValue('');
    setAttempts(0);
  };

  return (
    <div className={styles.guessContainer}>
      <Row gutter={[24, 24]}>
        {/* Game Info Card */}
        <Col xs={24} sm={24} md={12} lg={12}>
          <Card
            title="🎮 Trò Chơi Đoán Số"
            bordered={false}
            className={styles.gameCard}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              {/* Game Status */}
              <div>
                <p className={styles.label}>Trạng thái trò chơi:</p>
                {gameWon ? (
                  <Tag color="green" style={{ fontSize: '16px', padding: '8px 16px' }}>
                    ✓ Bạn đã thắng!
                  </Tag>
                ) : gameOver ? (
                  <Tag color="red" style={{ fontSize: '16px', padding: '8px 16px' }}>
                    ✗ Trò chơi kết thúc
                  </Tag>
                ) : (
                  <Tag color="blue" style={{ fontSize: '16px', padding: '8px 16px' }}>
                    ▶ Đang chơi
                  </Tag>
                )}
              </div>

              <Divider />

              {/* Attempts Counter */}
              <div>
                <p className={styles.label}>Lượt dự đoán:</p>
                <div className={styles.counter}>
                  {attempts}/{maxAttempts}
                </div>
              </div>

              <Divider />

              {/* Game Instructions */}
              <div>
                <p className={styles.label}>Hướng dẫn:</p>
                <ul style={{ paddingLeft: '20px' }}>
                  <li>Hệ thống sẽ sinh ra một số từ 1 đến 100</li>
                  <li>Bạn có 10 lượt để đoán đúng</li>
                  <li>Sau mỗi lần đoán, hệ thống sẽ cho phản hồi</li>
                  <li>Đoán đúng để thắng cuộc!</li>
                </ul>
              </div>
            </Space>
          </Card>
        </Col>

        {/* Input Card */}
        <Col xs={24} sm={24} md={12} lg={12}>
          <Card
            title="📝 Nhập Dự Đoán"
            bordered={false}
            className={styles.inputCard}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <div>
                <label className={styles.label}>Nhập số (1-100):</label>
                <Input
                  type="number"
                  placeholder="Nhập số của bạn..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={gameOver}
                  min={1}
                  max={100}
                  size="large"
                  className={styles.input}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <Button
                  type="primary"
                  onClick={handleGuess}
                  disabled={gameOver}
                  size="large"
                  block
                >
                  Dự đoán
                </Button>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={startNewGame}
                  size="large"
                >
                  Chơi lại
                </Button>
              </div>

              {gameOver && (
                <Card
                  style={{
                    backgroundColor: gameWon ? '#f6ffed' : '#fff1f0',
                    borderColor: gameWon ? '#b7eb8f' : '#ffccc7',
                  }}
                >
                  <div style={{ textAlign: 'center' }}>
                    {gameWon ? (
                      <>
                        <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#52c41a' }}>
                          🎉 Chúc mừng! 🎉
                        </p>
                        <p>Bạn đã đoán đúng sau {attempts} lượt!</p>
                      </>
                    ) : (
                      <>
                        <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#f5222d' }}>
                          😢 Trò chơi kết thúc
                        </p>
                        <p>Số đúng là: <strong>{randomNumber}</strong></p>
                        <p>Bạn đã dùng hết {maxAttempts} lượt dự đoán</p>
                      </>
                    )}
                  </div>
                </Card>
              )}
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Records Table */}
      {guessRecords.length > 0 && (
        <Row style={{ marginTop: '24px' }}>
          <Col xs={24}>
            <Card
              title={`📊 Lịch sử dự đoán (${guessRecords.length})`}
              extra={
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={handleClear}
                  size="small"
                >
                  Xóa
                </Button>
              }
              bordered={false}
            >
              <div className={styles.recordsList}>
                {guessRecords.map((record, index) => (
                  <div key={index} className={styles.recordItem}>
                    <span className={styles.attempt}>
                      Lượt {record.attempt}
                    </span>
                    <span className={styles.guess}>
                      Số đoán: <strong>{record.guess}</strong>
                    </span>
                    <span
                      className={`${styles.feedback} ${
                        record.feedback.includes('đúng')
                          ? styles.correct
                          : record.feedback.includes('thấp')
                          ? styles.low
                          : styles.high
                      }`}
                    >
                      {record.feedback}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </Col>
        </Row>
      )}
    </div>
  );
};

export default GuessNumber;
