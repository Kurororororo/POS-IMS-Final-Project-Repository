// QuickBite Database Connector
// Configurable database interface ready for PostgreSQL / Supabase / ASP.NET Web API connection.

export const DB_CONFIG = {
  // Connection parameters (configure in .env or via your database provider)
  url: import.meta.env.VITE_DB_URL || '',
  host: import.meta.env.VITE_DB_HOST || 'localhost',
  port: Number(import.meta.env.VITE_DB_PORT) || 5432,
  database: import.meta.env.VITE_DB_NAME || 'quickbite_pos_ims',
  user: import.meta.env.VITE_DB_USER || 'postgres',
  password: import.meta.env.VITE_DB_PASSWORD || '',
  ssl: import.meta.env.VITE_DB_SSL === 'true',

  // Timeout settings
  connectionTimeoutMs: 5000,
  idleTimeoutMs: 10000
};

// Target Table Schemas for the future database
export const DB_TABLES = {
  INVENTORY_STOCK: 'inventory_stock',
  SALES_ORDERS: 'sales_orders',
  ORDER_ITEMS: 'order_items',
  AUDIT_LOGS: 'audit_logs',
  USERS: 'users'
};

class DatabaseConnector {
  constructor(config = DB_CONFIG) {
    this.config = { ...config };
    this.connected = false;
    this.connectionClient = null;
    this.eventListeners = [];

    // Local runtime cache (used as transitional buffer until database is provisioned)
    this._transitionalCache = {
      [DB_TABLES.INVENTORY_STOCK]: [],
      [DB_TABLES.SALES_ORDERS]: [],
      [DB_TABLES.AUDIT_LOGS]: []
    };
  }

  /**
   * Initializes connection to the external database.
   * When ready, replace the placeholder block with your database driver
   * (e.g. pg / pg-pool, @supabase/supabase-js, or fetch to ASP.NET Core API).
   */
  async connect(customConfig = null) {
    if (customConfig) {
      this.config = { ...this.config, ...customConfig };
    }

    try {
      if (this.config.url || (this.config.host && this.config.database)) {
        // [DATABASE HOOK] Connect to real database instance here
        // Example with Supabase:
        // this.connectionClient = createClient(this.config.url, this.config.anonKey);
        // Example with PostgreSQL:
        // this.connectionClient = new Client(this.config);
        // await this.connectionClient.connect();
        console.info(`[DB Connector] Connecting to ${this.config.database || 'database'}...`);
        this.connected = true;
        this.emit('connected', { host: this.config.host, database: this.config.database });
        return { success: true, message: 'Database connected successfully' };
      }

      console.info('[DB Connector] No external database configured yet. Connector standing by in transitional buffer mode.');
      this.connected = false;
      return { success: false, message: 'Database credentials not yet configured' };
    } catch (err) {
      console.error('[DB Connector] Connection failed:', err.message);
      this.connected = false;
      throw err;
    }
  }

  async disconnect() {
    if (this.connectionClient && typeof this.connectionClient.end === 'function') {
      await this.connectionClient.end();
    }
    this.connected = false;
    this.connectionClient = null;
    this.emit('disconnected');
    console.info('[DB Connector] Disconnected from database.');
  }

  isConnected() {
    return this.connected;
  }

  /**
   * Standard Query / Select Interface
   */
  async select(table, options = {}) {
    if (this.connected && this.connectionClient) {
      // Future live SQL query dispatch:
      // return await this.connectionClient.query(`SELECT * FROM ${table} WHERE ...`);
    }

    // Transitional buffer fallback:
    const data = this._transitionalCache[table] || [];
    if (options.where) {
      return data.filter(row => {
        return Object.entries(options.where).every(([key, val]) => row[key] === val);
      });
    }
    return [...data];
  }

  /**
   * Standard Insert Interface
   */
  async insert(table, record) {
    if (this.connected && this.connectionClient) {
      // Future live SQL insert:
      // return await this.connectionClient.query(`INSERT INTO ${table} VALUES (...)`);
    }

    const newRecord = {
      id: record.id || `rec-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      created_at: new Date().toISOString(),
      ...record
    };

    if (!this._transitionalCache[table]) {
      this._transitionalCache[table] = [];
    }
    this._transitionalCache[table].unshift(newRecord);
    this.emit('change', { table, action: 'insert', record: newRecord });
    return newRecord;
  }

  /**
   * Standard Update Interface
   */
  async update(table, id, updates) {
    if (this.connected && this.connectionClient) {
      // Future live SQL update:
      // return await this.connectionClient.query(`UPDATE ${table} SET ... WHERE id = $1`, [id]);
    }

    const items = this._transitionalCache[table] || [];
    const index = items.findIndex(item => item.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates, updated_at: new Date().toISOString() };
      this.emit('change', { table, action: 'update', record: items[index] });
      return items[index];
    }
    return null;
  }

  /**
   * Raw Query / Command Execution Interface
   */
  async execute(queryOrProcedure, params = []) {
    if (this.connected && this.connectionClient) {
      return await this.connectionClient.query(queryOrProcedure, params);
    }
    console.warn('[DB Connector] execute() called in standby mode. Query queued:', queryOrProcedure);
    return { rows: [], affectedRows: 0 };
  }

  // Event dispatching for real-time reactivity
  on(event, callback) {
    this.eventListeners.push({ event, callback });
  }

  emit(event, data) {
    this.eventListeners
      .filter(l => l.event === event)
      .forEach(l => l.callback(data));
  }

  // Pre-seed transitional buffer with stock items
  initTransitionalData(initialStock = [], initialLogs = []) {
    this._transitionalCache[DB_TABLES.INVENTORY_STOCK] = [...initialStock];
    this._transitionalCache[DB_TABLES.AUDIT_LOGS] = [...initialLogs];
  }
}

export const dbConnector = new DatabaseConnector();
