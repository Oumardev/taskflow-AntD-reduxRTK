import React from 'react';
import { Typography, Card, Row, Col, Statistic, Divider } from 'antd';
import { ProjectOutlined, CheckCircleOutlined, CheckSquareOutlined } from '@ant-design/icons';
import { useGetDashboardSummaryQuery } from '../../redux/services/dashboardApi';

const { Title } = Typography;

const HomePage: React.FC = () => {

  const titleStyle = {
    textAlign: 'center'
  };

  const { data: dashboardSummary } = useGetDashboardSummaryQuery();

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2} style={titleStyle}>Tableau de bord</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={8}>
          <Card hoverable>
            <Statistic
              title="Projets"
              value={dashboardSummary?.totalProjects}
              prefix={<ProjectOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card hoverable>
            <Statistic
              title="Tâches"
              value={dashboardSummary?.totalTasks}
              prefix={<CheckSquareOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card hoverable>
            <Statistic
              title="Progression"
              value={dashboardSummary?.completedTasksPercentage}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Divider>Tâches par statut</Divider>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={8}>
          <Card hoverable>
            <Statistic
              title="À faire"
              value={dashboardSummary?.tasksByStatus.todo}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card hoverable>
            <Statistic
              title="En cours"
              value={dashboardSummary?.tasksByStatus.inProgress}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card hoverable>
            <Statistic
              title="Terminées"
              value={dashboardSummary?.tasksByStatus.done}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default HomePage;