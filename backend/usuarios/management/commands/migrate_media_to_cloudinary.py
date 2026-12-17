"""Migrates existing local media to Cloudinary."""

from usuarios.management.commands.migrate_media_to_s3 import Command as S3MigrationCommand


class Command(S3MigrationCommand):
    help = "Migra media local a Cloudinary (dry-run por defecto)"

    def handle(self, *args, **options):
        options["destination"] = "cloudinary"
        return super().handle(*args, **options)
