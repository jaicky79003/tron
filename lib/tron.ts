import TronWeb from 'tronweb';

declare global {
    interface Window {
        tronWeb: any;
        tronLink: any;
    }
}

export const getTronWeb = () => {
    if (typeof window !== 'undefined' && window.tronWeb && window.tronWeb.ready) {
        return window.tronWeb;
    }
    return null;
};

export const connectWallet = async () => {
    if (typeof window === 'undefined') return null;

    if (window.tronLink) {
        try {
            await window.tronLink.request({ method: 'tron_requestAccounts' });
            if (window.tronWeb && window.tronWeb.ready) {
                return window.tronWeb.defaultAddress.base58;
            }
        } catch (e) {
            console.error('Wallet connection failed', e);
            throw new Error('User rejected the connection.');
        }
    } else {
        throw new Error('TronLink not installed.');
    }
};

export const sendTrx = async (to: string, amount: number) => {
    const tronWeb = getTronWeb();
    if (!tronWeb) throw new Error('Wallet not connected');

    const sun = tronWeb.toSun(amount);
    const transaction = await tronWeb.trx.sendTransaction(to, sun);
    return transaction;
};
