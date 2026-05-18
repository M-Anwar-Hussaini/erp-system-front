// @ts-nocheck
"use client";

import { useState, useRef } from "react";
import { Form, Input, Button, Typography, Modal, notification, Spin, Checkbox } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import Lottie from 'lottie-react';
import animationData from '@/lottie/Welcome.json';
import Link from 'antd/es/typography/Link';

const { Title, Text } = Typography;

export default function LoginPage({ onLogin }) {
  const [loading, setLoading] = useState(false);
  const [forgotVisible, setForgotVisible] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const forgotEmailRef = useRef(null);

  const [form] = Form.useForm();
  const [forgotForm] = Form.useForm();

  const openForgotModal = () => {
    setForgotVisible(true);
    setTimeout(() => forgotEmailRef.current?.focus(), 100);
  };

  // Login submit
  const handleSubmit = (values) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (values.username === 'admin' && values.password === 'admin') {
        notification.success({
          timeout: 3000,
           showProgress: true,
      duration: 5,
          title: 'Login Successful',
          description: 'Welcome to your ERP dashboard!',
          placement: 'topRight',
        });
        onLogin?.();
      } else {
        form.setFields([
          { name: 'username', errors: [] },
          { name: 'password', errors: ['Incorrect username or password'] },
        ]);
        notification.error({
          title: 'Login Failed',
          description: 'Please check your credentials.',
          placement: 'topRight',
        });
      }
    }, 1000);
  };

  // Forgot Password submit
  const handleForgotPassword = (values) => {
    setForgotLoading(true);
    setTimeout(() => {
      setForgotLoading(false);
      notification.success({
        title: 'Reset Link Sent',
        description: `Password reset link sent to ${values.email}`,
        placement: 'topRight',
      });
      forgotForm.resetFields();
      setForgotVisible(false);
    }, 1000);
  };

  // Demo account request
  const handleDemoRequest = () => {
    setDemoLoading(true);
    setTimeout(() => {
      setDemoLoading(false);
      notification.success({
        title: 'Demo Requested',
        description: 'Your request for a demo account has been submitted!',
        placement: 'topRight',
      });
    }, 1000);
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen w-full bg-gray-100">
      {/* Left - Form */}
      <div className="md:w-6/12 flex flex-col justify-center px-12 py-16 md:px-20 relative">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-20 flex items-center justify-center rounded-2xl">
            <Spin size="large" />
          </div>
        )}

        <div className="mb-8 text-gray-800 z-10">
          <Title level={1} className="text-4xl font-extrabold tracking-tight text-gray-900">
            Welcome Back
          </Title>
          <Text className="text-gray-600 text-lg">
            Please login to your ERP account or explore options below
          </Text>
        </div>

        <Form
          layout="vertical"
          onFinish={handleSubmit}
          form={form}
          className="space-y-6 relative z-10"
        >
          <Form.Item
            label="Username"
            name="username"
            rules={[{ required: true, message: 'Please input your username!' }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Username"
              autoFocus
              size="large"
              className="bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 transition"
            />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Password"
              size="large"
              className="bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 transition"
            />
          </Form.Item>
          <div className='flex justify-between gap-5'>


            <Checkbox className="text-gray-700">Remember me</Checkbox>

             <Link
            className="text-blue-600 cursor-pointer hover:underline"
            onClick={openForgotModal}
            >
            Forgot Password?
          </Link>
              </div>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={loading}
              className="bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-cyan-400 hover:to-blue-400 text-white font-bold shadow-md rounded-xl transition transform hover:scale-105"
            >
              Login
            </Button>
          </Form.Item>

       

          <Button
            type="default"
            block
            size="large"
            onClick={handleDemoRequest}
            loading={demoLoading}
            className="mt-4 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold shadow rounded-xl transition transform hover:scale-105"
          >
            Request Demo Account
          </Button>
        </Form>
      </div>

      {/* Right - Lottie Animation */}
      <div
        className="md:w-6/7 hidden md:flex relative overflow-hidden  
        justify-center items-center
        rounded-l-3xl shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #a1c4fd, #c2e9fb)',
        }}
      >
        <Lottie animationData={animationData} loop className=" w-[500px]" />
      </div>

      {/* Forgot Password Modal */}
      <Modal
        title="Forgot Password"
        open={forgotVisible}
        onCancel={() => setForgotVisible(false)}
        footer={null}
        centered
        bodyStyle={{ borderRadius: '16px', background: '#ffffff', color: '#000' }}
      >
        <Form layout="vertical" onFinish={handleForgotPassword} form={forgotForm}>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Please input your email!' },
              { type: 'email', message: 'Enter a valid email!' },
            ]}
          >
            <Input
              ref={forgotEmailRef}
              prefix={<MailOutlined />}
              placeholder="Email"
              size="large"
              className="bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 transition"
            />
          </Form.Item>

          <Form.Item className="flex justify-between items-center">
            <Button
              type="default"
              onClick={() => setForgotVisible(false)}
              className="bg-gray-100 text-gray-800 hover:bg-gray-200 transition rounded-xl"
            >
              Back to Login
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={forgotLoading}
              className="bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-cyan-400 hover:to-blue-400 text-white font-bold shadow-md rounded-xl transition transform hover:scale-105"
            >
              Send Reset Link
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}