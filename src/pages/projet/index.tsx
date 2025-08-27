import { EditOutlined, DeleteOutlined, ExclamationCircleFilled, PlusOutlined, EyeFilled } from '@ant-design/icons';
import { useGetProjectsQuery, useDeleteProjectMutation } from '../../redux/services/projectApi';
import { Avatar, Card, Flex, Col, Row, App, Typography, Button } from 'antd';
import ProjetModal from '../../components/dialog/ProjetModal';
import { useNavigate } from 'react-router-dom';
import type { Project } from '../../models';
import React, { useState } from 'react';

const { Text } = Typography;

const ProjetPageContent: React.FC = () => {

  const navigate = useNavigate();

  const [editedItem, setEditedItem] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteProject] = useDeleteProjectMutation();
  const { modal, message } = App.useApp();

  const showConfirm = (item: Project) => {
    modal.confirm({
      title: 'Voulez-vous vraiment supprimer ce projet ?',
      icon: <ExclamationCircleFilled />,
      content: <Text>Voulez-vous vraiment supprimer le projet <span style={{ fontWeight: 'bold' }}>{item.name}</span> ?</Text>,
      onOk() {
        deleteProject(item.id).unwrap().then(() => {
          message.success('Projet supprimé avec succès');
        });
      },
      onCancel() {
        message.info('Annulation');
      },
    });
  };

  const onEdited = async (item: Project) => {
    setEditedItem(item);
    setIsModalOpen(true);
  };

  const { data: projects, isLoading } = useGetProjectsQuery();

  return (
    <div>
      <Flex gap="middle" align="start" vertical>

        <Button icon={<PlusOutlined />} type="primary" onClick={() => setIsModalOpen(true)}>
          Ajouter un projet
        </Button>
        {
          isModalOpen && <ProjetModal
            isModalOpen={isModalOpen}
            setIsModalOpen={setIsModalOpen}
            editItem={editedItem}
            setEditedItem={setEditedItem}
          />
        }

        <Row gutter={[16, 16]}>
          {projects?.map((project, index) => (
            <Col key={index} xs={24} sm={12} lg={12}>
              <Card loading={isLoading} actions={[
                <EditOutlined key="edit" onClick={() => onEdited(project)} />,
                <DeleteOutlined key="delete" onClick={() => showConfirm(project)} />,
                <EyeFilled key="eye" onClick={() => navigate(`/project/${project.id}`)} />
              ]} style={{ minWidth: 250 }}>
                <Card.Meta
                  avatar={<Avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=1" />}
                  title={project.name}
                  description={
                    <div className='min-h-[60px]'>
                      <p>{project.description}</p>
                    </div>
                  }
                />
              </Card>
            </Col>
          ))}
        </Row>
      </Flex>
    </div>
  );
};

// Wrapper component with App context provider
const ProjetPage: React.FC = () => {
  return (
    <App>
      <ProjetPageContent />
    </App>
  );
};

export { ProjetPageContent };
export default ProjetPage;
