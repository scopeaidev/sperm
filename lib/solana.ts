import { Connection, PublicKey, clusterApiUrl } from '@solana/web3.js';

// Get Solana connection
export const getSolanaConnection = () => {
  const network = process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet';
  const rpcUrl = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl(network as any);
  return new Connection(rpcUrl, 'confirmed');
};

// Get token mint address
export const getTokenMintAddress = () => {
  const mintAddress = process.env.NEXT_PUBLIC_TOKEN_MINT_ADDRESS;
  if (!mintAddress) {
    throw new Error('Token mint address not configured');
  }
  return new PublicKey(mintAddress);
};

// Check if wallet holds the required token
export const checkTokenBalance = async (walletAddress: string): Promise<number> => {
  try {
    const connection = getSolanaConnection();
    const walletPublicKey = new PublicKey(walletAddress);
    const tokenMint = getTokenMintAddress();

    // Get token accounts for the wallet
    const tokenAccounts = await connection.getParsedTokenAccountsByOwner(
      walletPublicKey,
      { mint: tokenMint }
    );

    if (tokenAccounts.value.length === 0) {
      return 0;
    }

    // Sum up all token balances
    const totalBalance = tokenAccounts.value.reduce((sum, account) => {
      const balance = account.account.data.parsed.info.tokenAmount.uiAmount;
      return sum + (balance || 0);
    }, 0);

    return totalBalance;
  } catch (error) {
    console.error('Error checking token balance:', error);
    return 0;
  }
};

// Verify wallet has minimum token amount
export const verifyTokenHolder = async (walletAddress: string): Promise<boolean> => {
  const minTokenAmount = parseFloat(process.env.MIN_TOKEN_AMOUNT || '1');
  const balance = await checkTokenBalance(walletAddress);
  return balance >= minTokenAmount;
};

// Get wallet's SOL balance
export const getSolBalance = async (walletAddress: string): Promise<number> => {
  try {
    const connection = getSolanaConnection();
    const walletPublicKey = new PublicKey(walletAddress);
    const balance = await connection.getBalance(walletPublicKey);
    return balance / 1e9; // Convert lamports to SOL
  } catch (error) {
    console.error('Error getting SOL balance:', error);
    return 0;
  }
};

// Get all token holders with their balances
export const getAllTokenHolders = async (): Promise<Array<{ address: string; balance: number }>> => {
  try {
    const connection = getSolanaConnection();
    const tokenMint = getTokenMintAddress();
    const minTokenAmount = parseFloat(process.env.MIN_TOKEN_AMOUNT || '1');

    console.log('Fetching all token holders for mint:', tokenMint.toString());

    // Get all token accounts for this mint
    const accounts = await connection.getProgramAccounts(
      new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'), // SPL Token Program ID
      {
        filters: [
          {
            dataSize: 165, // Size of token account
          },
          {
            memcmp: {
              offset: 0, // Mint address is at offset 0
              bytes: tokenMint.toBase58(),
            },
          },
        ],
      }
    );

    console.log(`Found ${accounts.length} token accounts`);

    // Parse accounts and group by owner
    const holderBalances = new Map<string, number>();

    for (const account of accounts) {
      try {
        // Parse the token account data
        const data = account.account.data;

        // Owner is at bytes 32-64
        const ownerBytes = data.slice(32, 64);
        const owner = new PublicKey(ownerBytes).toString();

        // Amount is at bytes 64-72 (u64 little endian)
        const amountBytes = data.slice(64, 72);
        const amount = Number(
          amountBytes.reduce((acc, byte, i) => acc + BigInt(byte) * (BigInt(256) ** BigInt(i)), BigInt(0))
        );

        // Decimals - we need to get this from the mint
        // For now, assume 9 decimals (standard for Solana tokens)
        const decimals = 9;
        const balance = amount / Math.pow(10, decimals);

        // Add to holder's total balance
        const currentBalance = holderBalances.get(owner) || 0;
        holderBalances.set(owner, currentBalance + balance);
      } catch (error) {
        console.error('Error parsing token account:', error);
      }
    }

    // Filter holders with minimum balance and convert to array
    const holders = Array.from(holderBalances.entries())
      .filter(([_, balance]) => balance >= minTokenAmount)
      .map(([address, balance]) => ({ address, balance }))
      .sort((a, b) => b.balance - a.balance); // Sort by balance descending

    console.log(`Found ${holders.length} holders with minimum balance of ${minTokenAmount}`);

    return holders;
  } catch (error) {
    console.error('Error fetching token holders:', error);
    throw error;
  }
};

// Get snapshot of token holders at a specific moment
export const getTokenHoldersSnapshot = async (): Promise<{
  timestamp: string;
  holders: Array<{ address: string; balance: number }>;
  totalHolders: number;
}> => {
  const holders = await getAllTokenHolders();

  return {
    timestamp: new Date().toISOString(),
    holders,
    totalHolders: holders.length,
  };
};

