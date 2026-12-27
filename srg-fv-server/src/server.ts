import './config/env';
import app from './app';
import config from './config/config';
import { assertEncryptionKey } from './helper/encryption';

assertEncryptionKey();

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});
