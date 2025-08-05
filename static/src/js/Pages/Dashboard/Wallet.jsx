import React from 'react';
import { Head, usePage } from '@inertiajs/react';

export default function Wallet() {
  const { wallet = {}, transactions = [] } = usePage().props;

  return (
    <>
      <Head title="Mon portefeuille" />
      <div className="p-4 mt-20">
        <h1 className="text-2xl font-bold mb-4">Mon portefeuille</h1>

        {/* Current Wallet Balance */}
        <div className="bg-white p-4 rounded shadow mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Solde actuel</h2>
          <p className="text-2xl text-green-600 font-bold">{wallet.balance} FCFA</p>
        </div>

        {/* Withdraw Funds */}
        <div className="bg-white p-4 rounded shadow mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Demande de retrait</h2>
          <form>
            <div className="mb-2">
              <label className="block text-sm font-medium">Montant (FCFA)</label>
              <input type="number" className="w-full border p-2 rounded mt-1" placeholder="1000" />
            </div>
            <div className="mb-2">
              <label className="block text-sm font-medium">Méthode de retrait</label>
              <select className="w-full border p-2 rounded mt-1">
                <option>Mobile Money</option>
                <option>Virement bancaire</option>
              </select>
            </div>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Soumettre</button>
          </form>
        </div>

        {/* Transaction History */}
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Historique des transactions</h2>
          {transactions.length === 0 ? (
            <p>Aucune transaction enregistrée.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Date</th>
                  <th className="text-left py-2">Type</th>
                  <th className="text-left py-2">Montant</th>
                  <th className="text-left py-2">Description</th>
                  <th className="text-left py-2">Statut</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-2">{tx.date}</td>
                    <td className="py-2">{tx.type}</td>
                    <td className={`py-2 font-semibold ${tx.type === 'Crédit' ? 'text-green-600' : 'text-red-500'}`}>
                      {tx.amount} FCFA
                    </td>
                    <td className="py-2">{tx.description}</td>
                    <td className="py-2">{tx.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
