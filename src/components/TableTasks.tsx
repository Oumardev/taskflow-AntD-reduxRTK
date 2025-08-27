import { useDeleteTaskMutation } from '../redux/services/projectApi';
import { TaskPriority, TaskStatus, type Task } from '../models';
import { EditFilled, DeleteOutlined } from '@ant-design/icons';
import { Space, Table, Tag, App } from 'antd';
import type { TableProps } from 'antd';
import React from 'react';

interface DataType extends Task { }

interface TableTasksProps {
    data: DataType[];
    setEditedItem: React.Dispatch<React.SetStateAction<Task | null>>;
    setIsModalOpen: (open: boolean) => void;
}

const getColumns = (onEdit: (task: DataType) => void, onDelete: (task: DataType) => void): TableProps<DataType>['columns'] => [
    {
        title: 'Titre',
        dataIndex: 'title',
        key: 'title',
        render: (text) => <a key={`title-${text}`}>{text}</a>,
    },
    {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (text, record) => <Tag key={`status-${record.id}`} color={text === TaskStatus.TODO ? 'blue' : text === TaskStatus.IN_PROGRESS ? 'green' : 'red'}>{text}</Tag>,
    },
    {
        title: 'Priority',
        dataIndex: 'priority',
        key: 'priority',
        render: (text, record) => <Tag key={`priority-${record.id}`} color={text === TaskPriority.LOW ? 'blue' : text === TaskPriority.MEDIUM ? 'green' : 'red'}>{text}</Tag>,
    },
    {
        title: 'Action',
        key: 'action',
        render: (_, record) => (
            <Space key={`action-${record.id}`} size="middle">
                <EditFilled key={`edit-${record.id}`} style={{ fontSize: 15, cursor: 'pointer' }} onClick={() => onEdit(record)} />
                <DeleteOutlined key={`delete-${record.id}`} style={{ color: 'red', fontSize: 15, cursor: 'pointer' }} onClick={() => onDelete(record)} />
            </Space>
        ),
    },
];

const TableTasks: React.FC<TableTasksProps> = ({ data, setEditedItem, setIsModalOpen }) => {

    const [deleteTask] = useDeleteTaskMutation();
    const { message } = App.useApp();

    const handleEdit = (task: DataType) => {
        setEditedItem(task);
        setIsModalOpen(true);
    };

    const handleDelete = (task: DataType) => {
        deleteTask(task.id || '').unwrap().then(() => {
            message.success('Tâche supprimée avec succès');
        });
    };

    const columns = getColumns(handleEdit, handleDelete);

    return <Table<DataType> columns={columns} dataSource={data} />;
};

export default TableTasks;