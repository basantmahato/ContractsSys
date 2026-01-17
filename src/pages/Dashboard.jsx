import React from 'react';
import { useContracts } from '../context/ContractContext';
import StatusBadge from '../components/StatusBadge';

const Dashboard = () => {
  const { contracts, nextStage, deleteContract, revokeContract, STAGES } = useContracts();

  const handlePrintContract = (contract) => {
    const printWindow = window.open('', '_blank');
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Contract - ${contract.name}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
            .contract-header { text-align: center; border-bottom: 2px solid #0e4b66; padding-bottom: 20px; margin-bottom: 30px; }
            .contract-header h1 { color: #0e4b66; margin: 0; }
            .contract-content { line-height: 1.8; }
            .contract-field { margin-bottom: 20px; }
            .contract-field strong { display: block; margin-bottom: 5px; color: #0e4b66; }
            .contract-signature { margin-top: 40px; padding-top: 30px; border-top: 2px solid #e2e8f0; }
            .contract-signature img { max-width: 300px; display: block; margin: 20px 0; }
            .signature-date { margin-top: 10px; font-style: italic; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>
          <div class="contract-header">
            <h1>CONTRACT AGREEMENT</h1>
          </div>
          <div class="contract-content">
            <div class="contract-field">
              <strong>Contract ID:</strong> ${contract.id}
            </div>
            <div class="contract-field">
              <strong>Contract Name:</strong> ${contract.name}
            </div>
            <div class="contract-field">
              <strong>Contract Type:</strong> ${contract.type}
            </div>
            <div class="contract-field">
              <strong>Status:</strong> ${contract.status}
            </div>
            ${contract.clientName ? `<div class="contract-field"><strong>Client Name:</strong> ${contract.clientName}</div>` : ''}
            ${contract.contractValue ? `<div class="contract-field"><strong>Contract Value:</strong> ${contract.contractValue}</div>` : ''}
            ${contract.description ? `<div class="contract-field"><strong>Description:</strong><p>${contract.description}</p></div>` : ''}
            ${contract.signature ? `
              <div class="contract-signature">
                <strong>Signature:</strong>
                <img src="${contract.signature}" alt="Signature" />
                <div class="signature-date">Date: ${contract.createdAt}</div>
              </div>
            ` : ''}
          </div>
        </body>
      </html>
    `;
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const getStatusIndex = (status) => {
    return STAGES.indexOf(status);
  };

  const handleDeleteContract = (contract) => {
    if (window.confirm(`Are you sure you want to permanently delete the contract "${contract.name}"? This action cannot be undone.`)) {
      deleteContract(contract.id);
    }
  };

  const handleRevokeContract = (contract) => {
    if (window.confirm(`Are you sure you want to revoke the contract "${contract.name}"? This will mark the contract as revoked.`)) {
      revokeContract(contract.id);
    }
  };

  return (
    <div className="container">
      <div className="dashboard-header no-print">
        <h1>Contract Dashboard</h1>
        <p className="dashboard-subtitle">Manage all your contracts and track their status</p>
      </div>

      {contracts.length === 0 ? (
        <div className="empty-state no-print">
          <p>No contracts found. Create your first contract to get started.</p>
        </div>
      ) : (
        <div className="contracts-grid no-print">
          {contracts.map(contract => (
            <div key={contract.id} className="contract-card">
              <div className="contract-card-header">
                <h3>{contract.name}</h3>
                <StatusBadge status={contract.status} />
              </div>
              
              <div className="status-timeline">
                {STAGES.map((stage, index) => {
                  const currentIndex = getStatusIndex(contract.status);
                  const isCompleted = index <= currentIndex;
                  const isCurrent = index === currentIndex;
                  return (
                    <div key={stage} className={`timeline-item ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                      <div className="timeline-dot"></div>
                      <span className="timeline-label">{stage}</span>
                      {index < STAGES.length - 1 && <div className="timeline-line"></div>}
                    </div>
                  );
                })}
              </div>

              <div className="contract-card-details">
                <div className="detail-item">
                  <strong>ID:</strong> {contract.id}
                </div>
                <div className="detail-item">
                  <strong>Type:</strong> {contract.type}
                </div>
                <div className="detail-item">
                  <strong>Created:</strong> {contract.createdAt}
                </div>
                {contract.clientName && (
                  <div className="detail-item">
                    <strong>Client:</strong> {contract.clientName}
                  </div>
                )}
              </div>

              <div className="contract-card-actions">
                <button 
                  className="btn-primary" 
                  onClick={() => handlePrintContract(contract)}
                >
                  Print
                </button>
                {contract.status !== 'Locked' && contract.status !== 'Revoked' && (
                  <button 
                    className="btn-secondary" 
                    onClick={() => nextStage(contract.id)}
                  >
                    Advance Stage
                  </button>
                )}
                {contract.status !== 'Revoked' && (
                  <button 
                    className="btn-revoke" 
                    onClick={() => handleRevokeContract(contract)}
                    title="Revoke Contract"
                  >
                    Revoke
                  </button>
                )}
                <button 
                  className="btn-delete" 
                  onClick={() => handleDeleteContract(contract)}
                  title="Delete Contract"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;