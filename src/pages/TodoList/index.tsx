import React, { useState, useEffect } from 'react';
import {
  Button,
  Input,
  Card,
  Row,
  Col,
  message,
  Modal,
  Empty,
  Space,
  Checkbox,
  Tag,
  Popconfirm,
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import styles from './styles.less';

interface Todo {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
}

const TodoList: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputTitle, setInputTitle] = useState<string>('');
  const [inputDescription, setInputDescription] = useState<string>('');
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'pending'>('all');

  const STORAGE_KEY = 'todoList';

  // Load todos from localStorage on component mount
  useEffect(() => {
    loadTodos();
  }, []);

  // Save todos to localStorage whenever todos change
  useEffect(() => {
    saveTodos();
  }, [todos]);

  const loadTodos = () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        setTodos(JSON.parse(data));
      }
    } catch (error) {
      message.error('Lỗi khi tải danh sách từ localStorage');
    }
  };

  const saveTodos = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
      message.error('Lỗi khi lưu danh sách vào localStorage');
    }
  };

  const generateId = () => {
    return Math.max(...todos.map((t) => t.id), 0) + 1;
  };

  const handleAddTodo = () => {
    if (!inputTitle.trim()) {
      message.warning('Vui lòng nhập tiêu đề todo!');
      return;
    }

    if (editingId !== null) {
      // Update existing todo
      const updatedTodos = todos.map((todo) =>
        todo.id === editingId
          ? {
              ...todo,
              title: inputTitle,
              description: inputDescription,
            }
          : todo
      );
      setTodos(updatedTodos);
      message.success('Cập nhật todo thành công!');
      setEditingId(null);
    } else {
      // Add new todo
      const newTodo: Todo = {
        id: generateId(),
        title: inputTitle,
        description: inputDescription,
        completed: false,
        createdAt: new Date().toLocaleString('vi-VN'),
      };
      setTodos([newTodo, ...todos]);
      message.success('Thêm todo mới thành công!');
    }

    setInputTitle('');
    setInputDescription('');
    setIsModalVisible(false);
  };

  const handleEditTodo = (todo: Todo) => {
    setEditingId(todo.id);
    setInputTitle(todo.title);
    setInputDescription(todo.description);
    setIsModalVisible(true);
  };

  const handleDeleteTodo = (id: number) => {
    const updatedTodos = todos.filter((todo) => todo.id !== id);
    setTodos(updatedTodos);
    message.success('Xóa todo thành công!');
  };

  const handleToggleComplete = (id: number) => {
    const updatedTodos = todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    setTodos(updatedTodos);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
    setInputTitle('');
    setInputDescription('');
    setEditingId(null);
  };

  // Filter todos based on status
  const filteredTodos = todos.filter((todo) => {
    if (filterStatus === 'completed') return todo.completed;
    if (filterStatus === 'pending') return !todo.completed;
    return true;
  });

  const completedCount = todos.filter((t) => t.completed).length;
  const pendingCount = todos.filter((t) => !t.completed).length;

  return (
    <div className={styles.todoContainer}>
      <Row gutter={[24, 24]}>
        {/* Stats Cards */}
        <Col xs={24}>
          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <Card className={styles.statCard}>
                <div className={styles.statContent}>
                  <div className={styles.statIcon} style={{ color: '#1890ff' }}>
                    📋
                  </div>
                  <div className={styles.statInfo}>
                    <div className={styles.statLabel}>Tổng công việc</div>
                    <div className={styles.statValue}>{todos.length}</div>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className={styles.statCard}>
                <div className={styles.statContent}>
                  <div className={styles.statIcon} style={{ color: '#52c41a' }}>
                    ✅
                  </div>
                  <div className={styles.statInfo}>
                    <div className={styles.statLabel}>Đã hoàn thành</div>
                    <div className={styles.statValue}>{completedCount}</div>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className={styles.statCard}>
                <div className={styles.statContent}>
                  <div className={styles.statIcon} style={{ color: '#faad14' }}>
                    ⏳
                  </div>
                  <div className={styles.statInfo}>
                    <div className={styles.statLabel}>Đang chờ</div>
                    <div className={styles.statValue}>{pendingCount}</div>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
        </Col>

        {/* Controls */}
        <Col xs={24}>
          <Card bordered={false} className={styles.controlCard}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Button
                type="primary"
                size="large"
                icon={<PlusOutlined />}
                block
                onClick={() => setIsModalVisible(true)}
              >
                Thêm công việc mới
              </Button>

              {/* Filter Buttons */}
              <div className={styles.filterButtons}>
                <Button
                  type={filterStatus === 'all' ? 'primary' : 'default'}
                  onClick={() => setFilterStatus('all')}
                >
                  Tất cả ({todos.length})
                </Button>
                <Button
                  type={filterStatus === 'pending' ? 'primary' : 'default'}
                  onClick={() => setFilterStatus('pending')}
                >
                  Đang chờ ({pendingCount})
                </Button>
                <Button
                  type={filterStatus === 'completed' ? 'primary' : 'default'}
                  onClick={() => setFilterStatus('completed')}
                >
                  Đã xong ({completedCount})
                </Button>
              </div>
            </Space>
          </Card>
        </Col>

        {/* Todo Items */}
        <Col xs={24}>
          <Card bordered={false} className={styles.todoListCard}>
            {filteredTodos.length === 0 ? (
              <Empty
                description={
                  filterStatus === 'all'
                    ? 'Chưa có công việc nào'
                    : filterStatus === 'completed'
                    ? 'Chưa có công việc đã hoàn thành'
                    : 'Không có công việc đang chờ'
                }
                style={{ marginTop: '40px', marginBottom: '40px' }}
              />
            ) : (
              <div className={styles.todoList}>
                {filteredTodos.map((todo) => (
                  <div
                    key={todo.id}
                    className={`${styles.todoItem} ${todo.completed ? styles.completed : ''}`}
                  >
                    <div className={styles.todoCheckbox}>
                      <Checkbox
                        checked={todo.completed}
                        onChange={() => handleToggleComplete(todo.id)}
                      />
                    </div>

                    <div className={styles.todoContent}>
                      <div className={styles.todoTitle}>{todo.title}</div>
                      {todo.description && (
                        <div className={styles.todoDescription}>{todo.description}</div>
                      )}
                      <div className={styles.todoMeta}>
                        <span className={styles.todoDate}>{todo.createdAt}</span>
                        {todo.completed ? (
                          <Tag icon={<CheckCircleOutlined />} color="success">
                            Đã hoàn thành
                          </Tag>
                        ) : (
                          <Tag icon={<ClockCircleOutlined />} color="processing">
                            Đang chờ
                          </Tag>
                        )}
                      </div>
                    </div>

                    <div className={styles.todoActions}>
                      <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => handleEditTodo(todo)}
                        disabled={todo.completed}
                      />
                      <Popconfirm
                        title={<div>Xóa công việc?<br />Bạn có chắc muốn xóa công việc này?</div>}
                        onConfirm={() => handleDeleteTodo(todo.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                        placement="topRight"
                      >
                        <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Add/Edit Modal */}
      <Modal
        title={editingId !== null ? 'Chỉnh sửa công việc' : 'Thêm công việc mới'}
        visible={isModalVisible}
        onOk={handleAddTodo}
        onCancel={handleCloseModal}
        okText={editingId !== null ? 'Cập nhật' : 'Thêm'}
        cancelText="Hủy"
        width={600}
      >
        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontWeight: 600, marginBottom: '8px', display: 'block' }}>
            Tiêu đề <span style={{ color: 'red' }}>*</span>
          </label>
          <Input
            placeholder="Nhập tiêu đề công việc..."
            value={inputTitle}
            onChange={(e) => setInputTitle(e.target.value)}
            size="large"
            maxLength={100}
          />
        </div>
        <div>
          <label style={{ fontWeight: 600, marginBottom: '8px', display: 'block' }}>
            Mô tả
          </label>
          <Input.TextArea
            placeholder="Nhập mô tả công việc (tùy chọn)..."
            value={inputDescription}
            onChange={(e) => setInputDescription(e.target.value)}
            rows={4}
            maxLength={500}
          />
        </div>
      </Modal>
    </div>
  );
};

export default TodoList;
