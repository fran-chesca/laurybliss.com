import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';
import { Input } from '../../components/admin/Input.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../../components/admin/Select.jsx';
import { Button } from '../../components/admin/Button.jsx';
import { Label } from '../../components/admin/label.jsx'


export default function UserCreate({ roles = [] }) {
    const [form, setForm] = useState({
        username: '', email: '', password: '',
        role: roles[0]?.value, is_staff: false, is_approved: false,
    })

    const change = (k,v) => setForm(f => ({...f, [k]: v}))

    const submit = e => {
        e.preventDefault()
        router.post('/admin/users/create/', form)
    }

    return (
        <AdminLayout title="New User">
            <form className="max-w-md mx-auto space-y-4" onSubmit={submit}>
                <div>
                    <Label>Username</Label>
                    <Input required value={form.username} onChange={e => change('username', e.target.value)} />
                </div>
                <div>
                    <Label>Email</Label>
                    <Input type="email" required value={form.email} onChange={e => change('email', e.target.value)} />
                </div>
                <div>
                    <Label>Password</Label>
                    <Input type="password" required value={form.password} onChange={e => change('password', e.target.value)} />
                </div>
                <div>
                    <Label>Role</Label>
                    <Select value={form.role} onValueChange={v => change('role', v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {roles.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex gap-4">
                    <label className="flex items-center space-x-2">
                        <input type="checkbox" checked={form.is_staff} onChange={e => change('is_staff', e.target.checked)} />
                        <span>Staff?</span>
                    </label>
                    <label className="flex items-center space-x-2">
                        <input type="checkbox" checked={form.is_approved} onChange={e => change('is_approved', e.target.checked)} />
                        <span>Approved?</span>
                    </label>
                </div>
                <Button type="submit">Create User</Button>
            </form>
        </AdminLayout>
    )
}
