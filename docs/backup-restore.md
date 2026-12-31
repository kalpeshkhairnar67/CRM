# MySQL backup and restore

Back up the `sargcrm` database using MySQL's `mysqldump` tool and keep the resulting file encrypted and outside the web root:

```sh
mysqldump --single-transaction --routines --triggers sargcrm > sargcrm.sql
```

Restore into an empty database with:

```sh
mysql sargcrm < sargcrm.sql
```

Restrict access to backups, store them separately from the application host, and periodically test restores. Never commit database dumps or credentials.
