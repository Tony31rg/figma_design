import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { User, ChefHat } from 'lucide-react';

export function LoginScreen() {
  const navigate = useNavigate();
  const { setUserRole, setWaiterName } = useApp();
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<'waiter' | 'chef' | null>(null);

  const handleRoleSelect = (role: 'waiter' | 'chef') => {
    setSelectedRole(role);
    setUserRole(role);
    
    if (role === 'waiter') {
      // For waiter, we'll show name input and proceed
      if (name.trim()) {
        setWaiterName(name.trim());
        navigate('/waiter/dashboard');
      }
    } else {
      // For chef, go directly to kitchen
      navigate('/kitchen/queue');
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-2">KITCHENCUE</h1>
          <p className="text-gray-400 text-sm tracking-wider">REAL-TIME RESTAURANT CAFE</p>
        </div>

        {/* Role Selection Buttons */}
        <div className="space-y-4">
          {selectedRole === 'waiter' && (
            <div className="mb-6">
              <Input
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && name.trim()) {
                    handleRoleSelect('waiter');
                  }
                }}
                className="bg-[#2a2a2a] border-gray-700 text-white placeholder:text-gray-500 h-12"
              />
            </div>
          )}
          
          <Button
            onClick={() => {
              if (selectedRole === 'waiter' && name.trim()) {
                handleRoleSelect('waiter');
              } else {
                setSelectedRole('waiter');
              }
            }}
            className="w-full h-14 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold text-lg rounded-full"
          >
            <User className="w-5 h-5 mr-3" />
            I AM A WAITER
          </Button>

          <Button
            onClick={() => handleRoleSelect('chef')}
            className="w-full h-14 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold text-lg rounded-full"
          >
            <ChefHat className="w-5 h-5 mr-3" />
            I AM KITCHEN STAFF
          </Button>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500 text-xs">
          <p>Developed by Figma's Code</p>
        </div>
      </div>
    </div>
  );
}