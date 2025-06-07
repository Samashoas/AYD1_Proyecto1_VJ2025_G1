import React, { useState, useEffect } from 'react';
import { Table, Select, Button, Space, Tag, Modal, Form, Input, message, Popconfirm } from 'antd';
import moment from 'moment';

const { Column } = Table;
const { Option } = Select;
const { TextArea } = Input;

const Subscriptiones = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [form] = Form.useForm();

  // Datos mock para métodos, servicios y usuarios (en una app real vendrían de APIs)
  const [methods] = useState([
    { id: 1, nombre: 'Tarjeta de crédito' },
    { id: 2, nombre: 'PayPal' },
    { id: 3, nombre: 'Transferencia bancaria' }
  ]);

  const [services] = useState([
    { id: 1, nombre: 'Premium', precio: 9.99 },
    { id: 2, nombre: 'Básico', precio: 4.99 },
    { id: 3, nombre: 'Gratis', precio: 0 }
  ]);

  const [users] = useState([
    { id: 1, nombre: 'Usuario 1', email: 'usuario1@example.com' },
    { id: 2, nombre: 'Usuario 2', email: 'usuario2@example.com' },
    { id: 3, nombre: 'Usuario 3', email: 'usuario3@example.com' }
  ]);

  // Cargar datos del localStorage al iniciar
  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = () => {
    setLoading(true);
    const storedSubscriptions = localStorage.getItem('subscriptions');
    if (storedSubscriptions) {
      setSubscriptions(JSON.parse(storedSubscriptions));
    }
    setLoading(false);
  };

  const saveSubscriptions = (data) => {
    localStorage.setItem('subscriptions', JSON.stringify(data));
    setSubscriptions(data);
  };

  const showAddModal = () => {
    setCurrentSubscription(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const showEditModal = (record) => {
    setCurrentSubscription(record);
    form.setFieldsValue({
      ...record,
      fecha_inicio: moment(record.fecha_inicio),
      fecha_fin: moment(record.fecha_fin)
    });
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleSubmit = () => {
    form.validateFields().then(values => {
      const subscriptionData = {
        ...values,
        fecha_inicio: values.fecha_inicio.format('YYYY-MM-DD'),
        fecha_fin: values.fecha_fin.format('YYYY-MM-DD'),
        estado: values.estado || false
      };

      let updatedSubscriptions = [...subscriptions];
      
      if (currentSubscription) {
        // Editar suscripción existente
        subscriptionData.id = currentSubscription.id;
        const index = updatedSubscriptions.findIndex(s => s.id === currentSubscription.id);
        updatedSubscriptions[index] = subscriptionData;
        message.success('Suscripción actualizada correctamente');
      } else {
        // Agregar nueva suscripción
        subscriptionData.id = subscriptions.length > 0 
          ? Math.max(...subscriptions.map(s => s.id)) + 1 
          : 1;
        updatedSubscriptions.push(subscriptionData);
        message.success('Suscripción creada correctamente');
      }

      saveSubscriptions(updatedSubscriptions);
      setIsModalVisible(false);
    }).catch(info => {
      console.log('Validate Failed:', info);
    });
  };

  const handleDelete = (id) => {
    const updatedSubscriptions = subscriptions.filter(s => s.id !== id);
    saveSubscriptions(updatedSubscriptions);
    message.success('Suscripción eliminada correctamente');
  };

  const toggleStatus = (id) => {
    const updatedSubscriptions = subscriptions.map(s => 
      s.id === id ? { ...s, estado: !s.estado } : s
    );
    saveSubscriptions(updatedSubscriptions);
    message.success('Estado de suscripción actualizado');
  };

  const getStatusTag = (estado) => {
    return estado ? (
      <Tag color="green">ACTIVA</Tag>
    ) : (
      <Tag color="red">INACTIVA</Tag>
    );
  };

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? user.nombre : 'Usuario desconocido';
  };

  const getServiceName = (serviceId) => {
    const service = services.find(s => s.id === serviceId);
    return service ? service.nombre : 'Servicio desconocido';
  };

  const getMethodName = (methodId) => {
    const method = methods.find(m => m.id === methodId);
    return method ? method.nombre : 'Método desconocido';
  };

  return (
    <div className="subscriptions-container">
      <h1>Gestión de Suscripciones</h1>
      
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={showAddModal}>
          Agregar Suscripción
        </Button>
      </div>

      <Table 
        dataSource={subscriptions} 
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
        scroll={{ x: true }}
      >
        <Column 
          title="ID" 
          dataIndex="id" 
          key="id" 
          sorter={(a, b) => a.id - b.id}
        />
        <Column 
          title="Usuario" 
          key="id_usuario"
          render={(_, record) => getUserName(record.id_usuario)}
        />
        <Column 
          title="Servicio" 
          key="id_servicio"
          render={(_, record) => getServiceName(record.id_servicio)}
        />
        <Column 
          title="Método de pago" 
          key="id_metodo"
          render={(_, record) => getMethodName(record.id_metodo)}
        />
        <Column 
          title="Fecha inicio" 
          dataIndex="fecha_inicio" 
          key="fecha_inicio"
          sorter={(a, b) => new Date(a.fecha_inicio) - new Date(b.fecha_inicio)}
        />
        <Column 
          title="Fecha fin" 
          dataIndex="fecha_fin" 
          key="fecha_fin"
          sorter={(a, b) => new Date(a.fecha_fin) - new Date(b.fecha_fin)}
        />
        <Column 
          title="Estado" 
          dataIndex="estado" 
          key="estado" 
          render={(estado) => getStatusTag(estado)}
          filters={[
            { text: 'Activas', value: true },
            { text: 'Inactivas', value: false },
          ]}
          onFilter={(value, record) => record.estado === value}
        />
        <Column
          title="Acciones"
          key="actions"
          render={(_, record) => (
            <Space size="middle">
              <Button type="link" onClick={() => showEditModal(record)}>Editar</Button>
              <Button type="link" onClick={() => toggleStatus(record.id)}>
                {record.estado ? 'Desactivar' : 'Activar'}
              </Button>
              <Popconfirm
                title="¿Estás seguro de eliminar esta suscripción?"
                onConfirm={() => handleDelete(record.id)}
                okText="Sí"
                cancelText="No"
              >
                <Button type="link" danger>Eliminar</Button>
              </Popconfirm>
            </Space>
          )}
        />
      </Table>

      <Modal
        title={currentSubscription ? "Editar Suscripción" : "Agregar Suscripción"}
        visible={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            estado: true
          }}
        >
          <Form.Item
            name="id_usuario"
            label="Usuario"
            rules={[{ required: true, message: 'Selecciona un usuario' }]}
          >
            <Select placeholder="Selecciona un usuario">
              {users.map(user => (
                <Option key={user.id} value={user.id}>
                  {user.nombre} ({user.email})
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="id_servicio"
            label="Servicio"
            rules={[{ required: true, message: 'Selecciona un servicio' }]}
          >
            <Select placeholder="Selecciona un servicio">
              {services.map(service => (
                <Option key={service.id} value={service.id}>
                  {service.nombre} (${service.precio}/mes)
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="id_metodo"
            label="Método de pago"
            rules={[{ required: true, message: 'Selecciona un método de pago' }]}
          >
            <Select placeholder="Selecciona un método de pago">
              {methods.map(method => (
                <Option key={method.id} value={method.id}>{method.nombre}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="fecha_inicio"
            label="Fecha de inicio"
            rules={[{ required: true, message: 'Selecciona la fecha de inicio' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="fecha_fin"
            label="Fecha de fin"
            rules={[{ required: true, message: 'Selecciona la fecha de fin' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="estado"
            label="Estado"
            valuePropName="checked"
          >
            <Switch checkedChildren="Activa" unCheckedChildren="Inactiva" />
          </Form.Item>

          <Form.Item
            name="notas"
            label="Notas adicionales"
          >
            <TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Subscriptiones;