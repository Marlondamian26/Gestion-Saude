"""Django storage backend backed by Cloudinary."""

from datetime import datetime, timezone
import os
import time
from pathlib import PurePosixPath

import cloudinary
import cloudinary.uploader
from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import Storage


class CloudinaryStorage(Storage):
    folder_prefix = "gestion-saude"

    def __init__(self):
        cloudinary_url = os.getenv("CLOUDINARY_URL")
        if cloudinary_url:
            cloudinary.config(cloudinary_url=cloudinary_url, secure=True)
        else:
            cloudinary.config(
                cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
                api_key=os.getenv("CLOUDINARY_API_KEY"),
                api_secret=os.getenv("CLOUDINARY_API_SECRET"),
                secure=True,
            )

    def _public_id(self, name):
        clean_name = str(PurePosixPath(str(name).replace("\\", "/"))).lstrip("/")
        public_id = PurePosixPath(clean_name).with_suffix("")
        if clean_name == self.folder_prefix or clean_name.startswith(self.folder_prefix + "/"):
            return str(public_id)
        return str(PurePosixPath(self.folder_prefix) / public_id)

    def exists(self, name):
        public_id = self._public_id(name)
        for attempt in range(5):
            try:
                cloudinary.api.resource(public_id, resource_type="image")
                return True
            except Exception:
                if attempt < 4:
                    time.sleep(0.25 * (attempt + 1))
        return False

    def _save(self, name, content):
        public_id = self._public_id(name)
        if hasattr(content, "seek"):
            content.seek(0)
        result = cloudinary.uploader.upload(
            content,
            public_id=public_id,
            overwrite=True,
            invalidate=True,
            resource_type="image",
        )
        if not result or not result.get("public_id"):
            raise IOError("Cloudinary no devolvió un public_id válido")
        return name

    def url(self, name):
        extension = PurePosixPath(str(name)).suffix.lstrip(".")
        public_id = self._public_id(name)
        return cloudinary.CloudinaryImage(public_id).build_url(
            secure=True,
            format=extension or None,
        )

    def delete(self, name):
        if not name:
            return
        cloudinary.uploader.destroy(
            self._public_id(name),
            resource_type="image",
            invalidate=True,
        )

    def open(self, name, mode="rb"):
        if "b" not in mode:
            raise ValueError("CloudinaryStorage solo admite modo binario")
        import requests

        response = requests.get(self.url(name), timeout=30)
        response.raise_for_status()
        return ContentFile(response.content, name=name)

    def size(self, name):
        resource = cloudinary.api.resource(self._public_id(name), resource_type="image")
        return int(resource.get("bytes", 0))

    def get_modified_time(self, name):
        resource = cloudinary.api.resource(self._public_id(name), resource_type="image")
        created = resource.get("created_at")
        if not created:
            return datetime.now(timezone.utc)
        return datetime.fromisoformat(created.replace("Z", "+00:00"))

    def listdir(self, path):
        raise NotImplementedError("listdir no está implementado para CloudinaryStorage")
