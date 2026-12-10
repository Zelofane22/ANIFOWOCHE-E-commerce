from django.conf import settings
from django.core.files.storage import FileSystemStorage
from cloudinary_storage.storage import MediaCloudinaryStorage


class FolderedCloudinaryStorage(MediaCloudinaryStorage):
    """Cloudinary storage that isolates media per environment.

    New uploads go under ``<CLOUDINARY_FOLDER>/media/`` (``PREFIX`` in
    ``CLOUDINARY_STORAGE``), e.g. ``Prod-anifowoche/media/products/x``.

    Media uploaded before the per-environment folders existed are stored
    in the database as ``media/...`` (public_id without folder). The base
    class would prepend the new prefix to them and break their URL, so
    names already under the legacy prefix are left untouched.
    """

    LEGACY_PREFIX = "media/"

    def _prepend_prefix(self, name):
        if name.startswith(self.LEGACY_PREFIX):
            return name
        return super()._prepend_prefix(name)


class ReadOnlyCloudinaryStorage(FolderedCloudinaryStorage):
    """Cloudinary storage that only reads — writes go to local disk.

    In dev we want to display images already uploaded to Cloudinary in
    production, but any new upload must stay on the local disk so that
    tests never mutate the production bucket.

    * ``url()`` / ``_open()`` → Cloudinary (read path).
    * ``save()`` / ``delete()`` → local ``FileSystemStorage``.
    """

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self._local = FileSystemStorage()

    # ── Write path (local only) ──────────────────────────────────────────
    def save(self, name, content, max_length=None):
        return self._local.save(name, content, max_length=max_length)

    def delete(self, name):
        return self._local.delete(name)

    def exists(self, name):
        if self._local.exists(name):
            return True
        return super().exists(name)

    def get_valid_name(self, name):
        return self._local.get_valid_name(name)

    def path(self, name):
        return self._local.path(name)

    # ── Read path (Cloudinary) ───────────────────────────────────────────
    def url(self, name):
        if self._local.exists(name):
            return settings.MEDIA_URL + name
        return super().url(name)

    def _open(self, name, mode="rb"):
        if self._local.exists(name):
            return self._local._open(name, mode)
        return super()._open(name, mode)
