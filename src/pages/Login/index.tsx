import { Button, Checkbox, Form, Grid, Input, theme, Typography, App } from "antd";
import { useLoginMutation } from "../../redux/services/userApi";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { paths } from "../../routes/paths";

const { useToken } = theme;
const { useBreakpoint } = Grid;
const { Text, Title, Link } = Typography;

export default function LoginPage() {

  const { token } = useToken();
  const screens = useBreakpoint();
  const navigate = useNavigate();

  const { message } = App.useApp();

  const [login, { isLoading }] = useLoginMutation();

  const onFinish = async (values: any) => {
    try {
      const { confirmPassword, remember, ...registerData } = values;

      const response = await login(registerData).unwrap();

      if (remember && response.accessToken) {
        localStorage.setItem('token', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
      }

      message.success('Inscription réussie!');

      navigate(paths.root);
    } catch (error: any) {
      const errorMessage = error.data?.message || 'Erreur lors de l\'inscription';
      message.error(errorMessage);
    }
  };

  const styles = {
    container: {
      margin: "0 auto",
      padding: screens.md ? `${token.paddingXL}px` : `${token.sizeXXL}px ${token.padding}px`,
      width: "380px"
    },
    header: {
      marginBottom: token.marginXL
    },
    section: {
      alignItems: "center",
      backgroundColor: token.colorBgContainer,
      display: "flex",
      height: screens.sm ? "100vh" : "auto",
      padding: screens.md ? `${token.sizeXXL}px 0px` : "0px"
    },
    text: {
      color: token.colorTextSecondary
    },
    title: {
      fontSize: screens.md ? token.fontSizeHeading2 : token.fontSizeHeading3
    }
  };

  return (
    <section style={styles.section}>
      <div style={styles.container}>
        <div style={styles.header}>
          <Title style={styles.title}>Se connecter</Title>
          <Text style={styles.text}>
            Bienvenue sur Taks Flow! Veuillez entrer vos détails ci-dessous pour
            vous connecter.
          </Text>
        </div>
        <Form
          name="normal_login"
          initialValues={{
            remember: true,
          }}
          onFinish={onFinish}
          layout="vertical"
          requiredMark="optional"
        >
          <Form.Item
            name="email"
            rules={[
              {
                type: "email",
                required: true,
                message: "Please input your Email!",
              },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="Email"
            />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[
              {
                required: true,
                message: "Please input your Password!",
              },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              type="password"
              placeholder="Password"
            />
          </Form.Item>
          <Form.Item>
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox>Se souvenir de moi</Checkbox>
            </Form.Item>
          </Form.Item>
          <Form.Item style={{ marginBottom: "0px" }}>
            <Button block={true} type="primary" loading={isLoading} htmlType="submit">
              Se connecter
            </Button>
          </Form.Item>

          <Form.Item style={{ marginBottom: "0px" }}>
            <span style={{ display: "flex", justifyContent: "center" }}>
              Pas encore de compte ? <Link href={paths.register}>S'inscrire</Link>
            </span>
          </Form.Item>
          
        </Form>
      </div>
    </section>
  );
}