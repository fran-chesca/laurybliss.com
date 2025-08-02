import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Head } from '@inertiajs/react';

export default function Login() {
  const { data, setData, post, processing, errors } = useForm({
    username: '',
    password: '',
  });

  const submit = (e) => {
    e.preventDefault();
    post('/accounts/login/');
  };

  return (
    <>
      <Head title="Login" />
      <div className="min-h-screen flex items-center justify-center">
        <form onSubmit={submit} className="bg-white p-6 rounded shadow-md w-full max-w-md">
          <h2 className="text-xl font-bold mb-4">Login</h2>

          <div className="mb-4">
            <label>Username</label>
            <input
              type="text"
              value={data.username}
              onChange={(e) => setData('username', e.target.value)}
              className="w-full border px-3 py-2 rounded"
            />
            {errors.username && <div className="text-red-500 text-sm">{errors.username}</div>}
          </div>

          <div className="mb-4">
            <label>Password</label>
            <input
              type="password"
              value={data.password}
              onChange={(e) => setData('password', e.target.value)}
              className="w-full border px-3 py-2 rounded"
            />
            {errors.password && <div className="text-red-500 text-sm">{errors.password}</div>}
          </div>

          <button type="submit" disabled={processing} className="w-full bg-orange-500 text-white py-2 rounded">
            Login
          </button>
        </form>
      </div>
    </>
  );
}
