
import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { UserCircleIcon, LockIcon, AcademicCapIcon, HomeIcon } from '../constants';
import { motion } from 'framer-motion';
import { addResident } from '../services/residentService';
import { API_BASE_URL } from '../services/config';

interface AddResidentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (data: { id: string; name: string; roomNumber: string }) => void;
}

const AddResidentModal: React.FC<AddResidentModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const [name, setName] = useState('');
    const [id, setId] = useState('');
    const [roomNumber, setRoomNumber] = useState('');
    const [floorNumber, setFloorNumber] = useState('');
    const [bedAllocation, setBedAllocation] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [layout, setLayout] = useState<any>(null);
    const [isLoadingLayout, setIsLoadingLayout] = useState(false);

    // Fetch available layout on mount
    useEffect(() => {
        const fetchLayout = async () => {
            setIsLoadingLayout(true);
            try {
                const response = await fetch(`${API_BASE_URL}/allocations/available`);
                const data = await response.json();
                if (data.success) {
                    setLayout(data.layout);
                } else {
                    console.error('Failed to load layout');
                }
            } catch (err) {
                console.error('Error loading layout:', err);
            } finally {
                setIsLoadingLayout(false);
            }
        };
        fetchLayout();
    }, [isOpen]); // Refetch when modal opens

    const availableFloors = layout ? Object.keys(layout) : [];

    // Filter rooms to only show those with at least one available bed
    const availableRooms = (layout && floorNumber)
        ? Object.keys(layout[floorNumber] || {}).filter(room => layout[floorNumber][room].length > 0)
        : [];

    const availableBeds = (layout && floorNumber && roomNumber) ? (layout[floorNumber][roomNumber] || []) : [];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        if (!name.trim() || !id.trim() || !roomNumber.trim()) {
            setError('Name, Room Number, and Roll Number are required.');
            return;
        }

        setIsLoading(true);
        const result = await addResident({ id, name, roomNumber, floorNumber, bedAllocation, password });
        setIsLoading(false);

        if (result.success) {
            setSuccessMessage('Resident added successfully!');
            setTimeout(() => {
                onSuccess({ id, name, roomNumber });
                onClose();
                setName('');
                setId('');
                setRoomNumber('');
                setFloorNumber('');
                setBedAllocation('');
                setPassword('');
                setSuccessMessage('');
            }, 1500);
        } else {
            setError(result.message);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Resident">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-neutral-700 dark:text-base-300 mb-1">Full Name</label>
                    <div className="relative rounded-md shadow-sm">
                        <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                            <UserCircleIcon />
                        </div>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 bg-base-100 dark:bg-neutral-800 border border-base-300 dark:border-neutral-600 rounded-md focus:ring-secondary focus:border-secondary shadow-sm sm:text-sm"
                            placeholder="Student Name"
                            disabled={isLoading}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-neutral-700 dark:text-base-300 mb-1">Floor Number</label>
                        <div className="relative rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                                <HomeIcon />
                            </div>
                            <select
                                value={floorNumber}
                                onChange={(e) => {
                                    setFloorNumber(e.target.value);
                                    setRoomNumber('');
                                    setBedAllocation('');
                                }}
                                className="block w-full pl-10 pr-3 py-2 bg-base-100 dark:bg-neutral-800 border border-base-300 dark:border-neutral-600 rounded-md focus:ring-secondary focus:border-secondary shadow-sm sm:text-sm"
                                disabled={isLoading || isLoadingLayout}
                            >
                                <option value="">Select Floor</option>
                                {availableFloors.map(f => (
                                    <option key={f} value={f}>Floor {f}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-neutral-700 dark:text-base-300 mb-1">Room Number</label>
                        <div className="relative rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                                <HomeIcon />
                            </div>
                            <select
                                value={roomNumber}
                                onChange={(e) => {
                                    setRoomNumber(e.target.value);
                                    setBedAllocation('');
                                }}
                                className="block w-full pl-10 pr-3 py-2 bg-base-100 dark:bg-neutral-800 border border-base-300 dark:border-neutral-600 rounded-md focus:ring-secondary focus:border-secondary shadow-sm sm:text-sm"
                                disabled={isLoading || !floorNumber}
                            >
                                <option value="">Select Room</option>
                                {availableRooms.map(r => (
                                    <option key={r} value={r}>Room {r} ({layout[floorNumber][r].length} beds)</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700 dark:text-base-300 mb-1">Bed Allocation</label>
                        <div className="relative rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                                <HomeIcon />
                            </div>
                            <select
                                value={bedAllocation}
                                onChange={(e) => setBedAllocation(e.target.value)}
                                className="block w-full pl-10 pr-3 py-2 bg-base-100 dark:bg-neutral-800 border border-base-300 dark:border-neutral-600 rounded-md focus:ring-secondary focus:border-secondary shadow-sm sm:text-sm"
                                disabled={isLoading || !roomNumber}
                            >
                                <option value="">Select Bed</option>
                                {availableBeds.map((b: string) => (
                                    <option key={b} value={b}>Bed {b}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-neutral-700 dark:text-base-300 mb-1">Roll Number (User ID)</label>
                    <div className="relative rounded-md shadow-sm">
                        <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                            <AcademicCapIcon />
                        </div>
                        <input
                            type="text"
                            value={id}
                            onChange={(e) => setId(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 bg-base-100 dark:bg-neutral-800 border border-base-300 dark:border-neutral-600 rounded-md focus:ring-secondary focus:border-secondary shadow-sm sm:text-sm"
                            placeholder="e.g. 21CSE101"
                            disabled={isLoading}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-neutral-700 dark:text-base-300 mb-1">Password (Optional)</label>
                    <div className="relative rounded-md shadow-sm">
                        <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                            <LockIcon />
                        </div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 bg-base-100 dark:bg-neutral-800 border border-base-300 dark:border-neutral-600 rounded-md focus:ring-secondary focus:border-secondary shadow-sm sm:text-sm"
                            placeholder="Default: 1234"
                            disabled={isLoading}
                        />
                    </div>
                    <p className="text-xs text-neutral-500 mt-1">Leave blank to use default password '1234'.</p>
                </div>

                {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
                {successMessage && <p className="text-green-600 text-sm mt-2">{successMessage}</p>}

                <div className="flex justify-end gap-3 mt-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-neutral-700 dark:text-base-300 bg-base-200 dark:bg-neutral-700 hover:bg-base-300 dark:hover:bg-neutral-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-neutral-500"
                        disabled={isLoading}
                    >
                        Cancel
                    </button>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Adding...' : 'Add Resident'}
                    </motion.button>
                </div>
            </form>
        </Modal>
    );
};

export default AddResidentModal;
