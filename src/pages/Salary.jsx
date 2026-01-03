import React, { useState, useEffect } from 'react';
import { Download, DollarSign, TrendingUp, TrendingDown, CreditCard, Loader2, Save } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import { supabase } from '../supabaseClient';

const SalaryCard = ({ label, amount, type = 'neutral' }) => (
    <div style={{
        backgroundColor: 'hsl(var(--color-bg-card))',
        padding: '20px',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--color-border-subtle)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    }}>
        <span style={{ color: 'hsl(var(--color-text-muted))' }}>{label}</span>
        <span style={{
            fontWeight: '600',
            fontSize: '1.1rem',
            color: type === 'earning' ? 'var(--color-success)' :
                type === 'deduction' ? 'var(--color-error)' : 'hsl(var(--color-text-main))'
        }}>
            {amount}
        </span>
    </div>
);

const Salary = () => {
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [salaryData, setSalaryData] = useState(null);

    // Admin State
    const [employees, setEmployees] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [editMode, setEditMode] = useState({
        ctc: 0,
        basic: 0,
        hra: 0,
        travel: 0,
        special: 0,
        pf: 0,
        pt: 200,
        net: 0
    });

    useEffect(() => {
        checkRoleAndFetch();
    }, []);

    const checkRoleAndFetch = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', user.id)
                .single();

            const admin = profile?.role === 'Admin';
            setIsAdmin(admin);

            if (admin) {
                // Fetch all employees for dropdown
                const { data: emps } = await supabase
                    .from('profiles')
                    .select('id, first_name, last_name, employee_id')
                    .order('first_name');
                setEmployees(emps || []);
            } else {
                // Fetch own salary
                fetchSalary(user.id);
            }

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSalary = async (userId) => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('salaries')
                .select('*')
                .eq('user_id', userId)
                .single();

            if (data) {
                setSalaryData(data);
                // Pre-fill form if admin selects this user
                setEditMode({
                    ctc: data.ctc,
                    basic: data.basic,
                    hra: data.hra,
                    travel: data.travel_allowance,
                    special: data.special_allowance,
                    pf: data.pf_deduction,
                    pt: data.professional_tax,
                    net: data.net_salary
                });
            } else {
                setSalaryData(null);
                // Reset form
                setEditMode({
                    ctc: 0,
                    basic: 0,
                    hra: 0,
                    travel: 0,
                    special: 0,
                    pf: 0,
                    pt: 200,
                    net: 0
                });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUserSelect = (e) => {
        const userId = e.target.value;
        setSelectedUser(userId);
        if (userId) fetchSalary(userId);
    };

    // Auto-calculate logic
    const handleCTCChange = (val) => {
        const ctc = parseFloat(val) || 0;

        // Logic: 
        // Basic = 50% of CTC
        // HRA = 50% of Basic
        // PF = 12% of Basic
        // PT = 200 (Fixed)
        // Travel = Fixed 1500 (example) or 0
        // Special = Remaining

        const basic = ctc * 0.5;
        const hra = basic * 0.5;
        const travel = 0; // Keeping simple as per request or set typically
        const pf = basic * 0.12;
        const pt = 200;

        // Total Deductions
        const totalDeductions = pf + pt;

        // Net Salary target (Monthly In-hand is usually CTC/12 minus deductions, 
        // but here 'CTC' input seems to imply Monthly Gross in many simple systems. 
        // Let's assume input is MONTHLY GROSS for simplicity of UI flow)

        // Gross = Basic + HRA + Travel + Special
        // Special = Gross - (Basic + HRA + Travel)

        const special = ctc - (basic + hra + travel);
        const net = ctc - totalDeductions;

        setEditMode({
            ctc,
            basic,
            hra,
            travel,
            special: special > 0 ? special : 0,
            pf,
            pt,
            net
        });
    };

    const saveSalary = async () => {
        if (!selectedUser) return alert("Select an employee first");

        try {
            // Check if exists
            const { data: existing } = await supabase
                .from('salaries')
                .select('id')
                .eq('user_id', selectedUser)
                .single();

            const payload = {
                user_id: selectedUser,
                ctc: editMode.ctc,
                basic: editMode.basic,
                hra: editMode.hra,
                travel_allowance: editMode.travel,
                special_allowance: editMode.special,
                pf_deduction: editMode.pf,
                professional_tax: editMode.pt,
                net_salary: editMode.net
            };

            let error;
            if (existing) {
                const { error: err } = await supabase
                    .from('salaries')
                    .update(payload)
                    .eq('id', existing.id);
                error = err;
            } else {
                const { error: err } = await supabase
                    .from('salaries')
                    .insert(payload);
                error = err;
            }

            if (error) throw error;
            alert("Salary updated successfully!");
            fetchSalary(selectedUser);

        } catch (error) {
            alert("Error saving: " + error.message);
        }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '50px' }}><Loader2 className="animate-spin" /></div>;

    // --- ADMIN VIEW ---
    if (isAdmin) {
        return (
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '20px' }}>Manage Salary <span style={{ fontSize: '1rem', background: 'var(--color-primary)', padding: '2px 8px', borderRadius: '4px' }}>Admin</span></h1>

                <div style={{ marginBottom: '30px' }}>
                    <label style={{ display: 'block', marginBottom: '10px' }}>Select Employee</label>
                    <select
                        value={selectedUser}
                        onChange={handleUserSelect}
                        style={{
                            width: '100%', padding: '12px', borderRadius: 'var(--radius-sm)',
                            background: 'hsl(var(--color-bg-card))', color: 'hsl(var(--color-text-main))', border: '1px solid var(--color-border-subtle)'
                        }}
                    >
                        <option value="">-- Choose Employee --</option>
                        {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name} ({emp.employee_id})</option>
                        ))}
                    </select>
                </div>

                {selectedUser && (
                    <div style={{
                        background: 'hsl(var(--color-bg-card))',
                        padding: '30px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--color-border-subtle)'
                    }}>
                        <h3 style={{ marginBottom: '20px', borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '10px' }}>Salary Calculator (Monthly)</h3>

                        <div style={{ marginBottom: '20px' }}>
                            <label>Monthly Gross Salary (CTC)</label>
                            <Input
                                type="number"
                                value={editMode.ctc}
                                onChange={(e) => handleCTCChange(e.target.value)}
                                placeholder="e.g. 50000"
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div>
                                <h4 style={{ color: 'var(--color-success)', marginBottom: '10px' }}>Earnings</h4>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                    <span>Basic (50%)</span> <span>{editMode.basic.toFixed(2)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                    <span>HRA (50% of Basic)</span> <span>{editMode.hra.toFixed(2)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                    <span>Special Allowance</span> <span>{editMode.special.toFixed(2)}</span>
                                </div>
                            </div>
                            <div>
                                <h4 style={{ color: 'var(--color-error)', marginBottom: '10px' }}>Deductions</h4>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                    <span>PF (12% of Basic)</span> <span>{editMode.pf.toFixed(2)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                    <span>Professional Tax</span> <span>{editMode.pt}</span>
                                </div>
                            </div>
                        </div>

                        <div style={{
                            background: 'var(--color-bg-overlay)', padding: '15px', borderRadius: 'var(--radius-sm)',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'
                        }}>
                            <span>Net Salary (In Hand)</span>
                            <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{editMode.net.toFixed(2)}</span>
                        </div>

                        <Button onClick={saveSalary} variant="primary" fullWidth>
                            <Save size={18} /> Save Salary Structure
                        </Button>
                    </div>
                )}
            </div>
        );
    }

    // --- EMPLOYEE VIEW ---
    if (!salaryData) return <div style={{ textAlign: 'center', padding: '50px', color: 'hsl(var(--color-text-muted))' }}>Salary information not updated yet. Contact Admin.</div>;

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '5px' }}>Salary Details</h1>
                    <p style={{ color: 'hsl(var(--color-text-muted))' }}>Overview of your monthly compensation</p>
                </div>
                <Button variant="outline">
                    <Download size={18} /> Download Payslip
                </Button>
            </div>

            {/* Net Pay Highlight */}
            <div style={{
                background: 'linear-gradient(135deg, hsl(var(--color-primary)) 0%, hsl(var(--color-primary-dark)) 100%)',
                borderRadius: 'var(--radius-md)',
                padding: '30px',
                marginBottom: '30px',
                color: 'white',
                boxShadow: 'var(--shadow-glow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <div>
                    <p style={{ opacity: 0.9, marginBottom: '5px' }}>Net Pay to be credited</p>
                    <h2 style={{ fontSize: '2.5rem', margin: 0 }}>${salaryData.net_salary}</h2>
                </div>
                <div style={{
                    width: '60px',
                    height: '60px',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <DollarSign size={30} />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px' }}>
                {/* Earnings Section */}
                <div>
                    <h3 style={{ marginBottom: '15px', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <TrendingUp size={20} /> Earnings
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <SalaryCard label="Basic Salary" amount={`$${salaryData.basic}`} type="earning" />
                        <SalaryCard label="House Rent Allowance (HRA)" amount={`$${salaryData.hra}`} type="earning" />
                        <SalaryCard label="Special Allowance" amount={`$${salaryData.special_allowance}`} type="earning" />
                        <SalaryCard label="Transport Allowance" amount={`$${salaryData.travel_allowance}`} type="earning" />
                    </div>
                </div>

                {/* Deductions Section */}
                <div>
                    <h3 style={{ marginBottom: '15px', color: 'var(--color-error)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <TrendingDown size={20} /> Deductions
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <SalaryCard label="Provident Fund (PF)" amount={`$${salaryData.pf_deduction}`} type="deduction" />
                        <SalaryCard label="Professional Tax" amount={`$${salaryData.professional_tax}`} type="deduction" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Salary;
