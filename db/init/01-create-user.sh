#!/bin/bash
set -e

mongosh \
  --username "$MONGO_INITDB_ROOT_USERNAME" \
  --password "$MONGO_INITDB_ROOT_PASSWORD" \
  --authenticationDatabase admin \
  "$MONGO_INITDB_DATABASE" \
  --eval "
    db.createUser({
      user: '${MONGO_APP_USERNAME}',
      pwd: '${MONGO_APP_PASSWORD}',
      roles: [
        {
          role: 'readWrite',
          db: 'sparklines'
        }
      ]
    });
  "

echo "Sparklines application user created."