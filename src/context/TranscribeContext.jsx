import React, { createContext, useContext, useState, useEffect } from 'react';
import { transcribeService } from '../utils/api';

const TranscribeContext = createContext();

export const TranscribeProvider = ({ children }) => {
    const [activeJob, setActiveJob] = useState(null); // Keep for backwards compatibility
    const [activeJobs, setActiveJobs] = useState([]); // Master registry for multi-job tracking
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [results, setResults] = useState(null);
    const [status, setStatus] = useState('idle');

    // High-Fidelity Multi-Job Poller
    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const { data } = await transcribeService.getActiveJobs();
                setActiveJobs(data || []);
                
                // Keep the primary active job in sync if it's in the list
                if (activeJob?.job_id) {
                    const current = data.find(j => j.job_id === activeJob.job_id);
                    if (current) {
                        setProgress(current.progress || 0);
                        setStatus(current.status);
                    } else if (status === 'processing') {
                        // Check if it just finished
                        const { data: final } = await transcribeService.getStatus(activeJob.job_id);
                        if (final.status === 'completed') {
                            setIsProcessing(false);
                            setStatus('completed');
                            setResults(final.result);
                        } else if (final.status === 'failed') {
                            setIsProcessing(false);
                            setStatus('failed');
                        }
                    }
                }
            } catch (err) {
                console.error("Multi-Job Heartbeat Failure", err);
            }
        }, 3000);
        return () => clearInterval(interval);
    }, [activeJob, status]);

    const startJob = (jobId, metadata) => {
        const job = { job_id: jobId, status: 'processing', metadata };
        setActiveJob(job);
        setIsProcessing(true);
        setStatus('processing');
        setProgress(0);
        setResults(null);
    };

    const clearJob = () => {
        setActiveJob(null);
        setIsProcessing(false);
        setStatus('idle');
        setProgress(0);
        setResults(null);
    };

    return (
        <TranscribeContext.Provider value={{ 
            activeJob, 
            activeJobs,
            isProcessing, 
            progress, 
            results, 
            status,
            startJob, 
            clearJob,
            setResults
        }}>
            {children}
        </TranscribeContext.Provider>
    );
};

export const useTranscribe = () => useContext(TranscribeContext);
