import { useCreateProjectMutation, useUpdateProjectMutation } from '../../redux/services/projectApi';
import { Button, Modal, Form, Input, App } from 'antd';
import type { Project } from '../../models';

interface ProjetModalProps {
  setEditedItem: React.Dispatch<React.SetStateAction<Project | null>>
  setIsModalOpen: (open: boolean) => void;
  editItem?: Project | null;
  isModalOpen: boolean;
}

const ProjetModal: React.FC<ProjetModalProps> = ({ isModalOpen, setIsModalOpen, editItem, setEditedItem }) => {

  const [createProject] = useCreateProjectMutation();
  const [updateProject] = useUpdateProjectMutation();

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
      updateProject({ id: editItem.id, ...values }).unwrap()
        .then(() => {
          setIsModalOpen(false);
          setEditedItem(null);
          message.success('Projet modifié avec succès');
        })
        .catch((error) => {
          message.error(error.data?.message || 'Erreur lors de la modification du projet');
        });
    } else {
      createProject(values).unwrap()
        .then(() => {
          setIsModalOpen(false);
          setEditedItem(null);
          message.success('Projet ajouté avec succès');
        })
        .catch((error) => {
          message.error(error.data?.message || 'Erreur lors de l\'ajout du projet');
        });
    }
  };

  return (
    <>
      <Modal
        title={editItem ? 'Modifier un projet' : 'Ajouter un projet'}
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
            name: editItem?.name,
            description: editItem?.description
          }}
          layout="vertical"
          onFinish={onFinish}>
          <Form.Item name="name" label="Titre" rules={[{ required: true }]}>
            <Input
              placeholder="Titre"
              defaultValue={editItem?.name}
            />
          </Form.Item>
          <Form.Item name="description" label="Description" rules={[{ required: true }]}>
            <Input.TextArea
              placeholder="Description"
              defaultValue={editItem?.description}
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

export default ProjetModal;