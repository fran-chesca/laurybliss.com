import React, { useState } from 'react';
import { router, usePage } from '@inertiajs/react';

export default function Login() {
  const { errors } = usePage().props;

  const [form, setForm] = useState({
    login: '',
    password: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    router.post('/accounts/login/', form);
  };

  return (
    <div className="h-screen flex justify-center items-center bg-gray-100">
      <div className="max-w-md w-full p-4 bg-white rounded shadow-md">
        <h2 className="text-2xl font-bold text-center mb-4">Login</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col">
            <label className="text-sm font-medium" htmlFor="login">Email or Username</label>
            <input
              type="text"
              name="login"
              id="login"
              placeholder="Email or Username"
              value={form.login}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring focus:ring-blue-500"
            />
            {errors?.login && <p className="text-sm text-red-500">{errors.login[0].message}</p>}
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-medium" htmlFor="password">Password</label>
            <input
              type="password"
              name="password"
              id="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring focus:ring-blue-500"
            />
            {errors?.password && <p className="text-sm text-red-500">{errors.password[0].message}</p>}
          </div>
          <button
            type="submit"
            className="w-full p-2 bg-blue-500 text-white rounded hover:bg-blue-700 focus:outline-none focus:ring focus:ring-blue-500"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
