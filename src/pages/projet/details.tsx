import { useGetProjectByIdQuery, useGetTaskByProjectIdQuery } from '../../redux/services/projectApi';
import { Typography, Button, Skeleton, Descriptions, FloatButton } from 'antd';
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons';
import TaskModal from '../../components/dialog/TaskModal';
import { useParams, useNavigate } from 'react-router-dom';
import TableTasks from '../../components/TableTasks';
import type { Task } from '../../models';
import { useState } from 'react';

const { Title, Text } = Typography;

export default function ProjetDetails() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editedItem, setEditedItem] = useState<Task | null>(null);

    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { data: project, isLoading, error } = useGetProjectByIdQuery(id || '');
    const { data: tasks } = useGetTaskByProjectIdQuery(id || '');

    if (isLoading) {
        return (
            <div style={{ padding: '24px' }}>
                <Skeleton active />
            </div>
        );
    }

    if (error || !project) {
        return (
            <div style={{ padding: '24px' }}>
                <Title level={4}>Erreur</Title>
                <Text type="danger">Le projet n'a pas pu être chargé ou n'existe pas.</Text>
                <div style={{ marginTop: '20px' }}>
                    <Button type="primary" onClick={() => navigate('/projet')} icon={<ArrowLeftOutlined />}>
                        Retour à la liste des projets
                    </Button>
                </div>
            </div>
        );
    }

    const floatButtonStyle = {
        background: '#1890ff',
    };

    return (
        <div className='flex flex-col gap-16' style={{ padding: '24px' }}>
            <Descriptions column={1} title="Projet Info">
                <Descriptions.Item label="Nom">{project.name}</Descriptions.Item>
                <Descriptions.Item label="Description">{project.description}</Descriptions.Item>
                <Descriptions.Item label="Date de creation">{String(project.createdAt).split('T')[0]}</Descriptions.Item>
            </Descriptions>

            <TableTasks
                data={tasks || []}
                setEditedItem={setEditedItem}
                setIsModalOpen={setIsModalOpen}
            />
            {
                isModalOpen && (
                    <TaskModal
                        isModalOpen={isModalOpen}
                        setIsModalOpen={setIsModalOpen}
                        editItem={editedItem}
                        setEditedItem={setEditedItem}
                        projectId={project.id}
                    />
                )
            }

            <FloatButton
                onClick={() => setIsModalOpen(true)}
                icon={<PlusOutlined />}
                style={floatButtonStyle}
            />
        </div>
    );
}
