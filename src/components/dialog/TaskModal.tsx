import { useCreateTaskMutation, useUpdateTaskMutation } from '../../redux/services/projectApi';
import { TaskPriority, TaskStatus, type Task } from '../../models';
import { Button, Modal, Form, Input, App, Select } from 'antd';

interface TaskModalProps {
    setEditedItem: React.Dispatch<React.SetStateAction<Task | null>>
    setIsModalOpen: (open: boolean) => void;
    editItem?: Task | null;
    isModalOpen: boolean;
    projectId: string;
}

const TaskModal: React.FC<TaskModalProps> = ({ isModalOpen, setIsModalOpen, editItem, setEditedItem, projectId }) => {

    const [createTask] = useCreateTaskMutation();
    const [updateTask] = useUpdateTaskMutation();

    const { message } = App.useApp();

    const handleOk = () => {
        setIsModalOpen(false);
        setEditedItem(null);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setEditedItem(null);
    };

    const onFinish = async (values: any) => {
        if (editItem) {
            updateTask({ id: editItem.id, ...values }).unwrap()
                .then(() => {
                    setIsModalOpen(false);
                    setEditedItem(null);
                    message.success('Tâche modifiée avec succès');
                })
                .catch((error) => {
                    message.error(error.data?.message || 'Erreur lors de la modification de la tâche');
                });
        } else {
            createTask({ ...values, projectId }).unwrap()
                .then(() => {
                    setIsModalOpen(false);
                    setEditedItem(null);
                    message.success('Tâche ajoutée avec succès');
                })
                .catch((error) => {
                    message.error(error.data?.message || 'Erreur lors de l\'ajout de la tâche');
                });
        }
    };

    return (
        <>
            <Modal
                title={editItem ? 'Modifier une tâche' : 'Ajouter une tâche'}
                closable={{ 'aria-label': 'Custom Close Button' }}
                open={isModalOpen}
                onOk={handleOk}
                onCancel={handleCancel}
                footer={null}
                afterClose={() => {
                    console.log('Modal closed');
                    setEditedItem(null)
                }}
            >
                <Form
                    initialValues={{
                        title: editItem?.title,
                        description: editItem?.description,
                        status: editItem?.status,
                        priority: editItem?.priority
                    }}
                    layout="vertical"
                    onFinish={onFinish}>
                    <Form.Item name="title" label="Titre" rules={[{ required: true }]}>
                        <Input
                            placeholder="Titre"
                            defaultValue={editItem?.title}
                        />
                    </Form.Item>
                    <Form.Item name="description" label="Description" rules={[{ required: true }]}>
                        <Input.TextArea
                            placeholder="Description"
                            defaultValue={editItem?.description}
                        />
                    </Form.Item>
                    <Form.Item name="status" label="Statut" rules={[{ required: true }]}>
                        <Select
                            placeholder="Statut"
                            defaultValue={editItem?.status}
                            options={Object.values(TaskStatus).map((status) => ({ label: status, value: status }))}
                        />
                    </Form.Item>
                    <Form.Item name="priority" label="Priorité" rules={[{ required: true }]}>
                        <Select
                            placeholder="Priorité"
                            defaultValue={editItem?.priority}
                            options={Object.values(TaskPriority).map((priority) => ({ label: priority, value: priority }))}
                        />
                    </Form.Item>

                    <Form.Item>
                        <Button block type="primary" htmlType="submit">
                            {editItem ? 'Modifier' : 'Ajouter'}
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </>
    );
};

export default TaskModal;