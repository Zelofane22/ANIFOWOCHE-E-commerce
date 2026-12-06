"""Stockage Cloudinary isolé par environnement (dossiers Prod-/dev-anifowoche)."""
import importlib
import os
from unittest import mock

from django.test import SimpleTestCase


def _load_storage_module():
    # cloudinary_storage exige des identifiants à l'import : on fournit des
    # valeurs factices (aucun appel réseau n'est fait dans ces tests).
    with mock.patch.dict(
        os.environ,
        {
            "CLOUDINARY_CLOUD_NAME": "testcloud",
            "CLOUDINARY_API_KEY": "key",
            "CLOUDINARY_API_SECRET": "secret",
        },
    ):
        import cloudinary

        cloudinary.config(cloud_name="testcloud", api_key="key", api_secret="secret")
        return importlib.import_module("apps.core.storage")


class FolderedCloudinaryStorageTests(SimpleTestCase):
    def setUp(self):
        storage_module = _load_storage_module()
        patcher = mock.patch.object(
            storage_module.FolderedCloudinaryStorage,
            "_get_prefix",
            return_value="Prod-anifowoche/media/",
        )
        patcher.start()
        self.addCleanup(patcher.stop)
        self.storage = storage_module.FolderedCloudinaryStorage()

    def test_new_upload_goes_to_environment_folder(self):
        self.assertEqual(
            self.storage._prepend_prefix("products/robe.jpg"),
            "Prod-anifowoche/media/products/robe.jpg",
        )

    def test_name_already_in_environment_folder_is_unchanged(self):
        name = "Prod-anifowoche/media/products/robe_abc123"
        self.assertEqual(self.storage._prepend_prefix(name), name)

    def test_legacy_media_name_is_unchanged(self):
        name = "media/products/robe_abc123"
        self.assertEqual(self.storage._prepend_prefix(name), name)

    def test_legacy_media_url_keeps_its_public_id(self):
        url = self.storage.url("media/products/robe_abc123.jpg")
        self.assertIn("/media/products/robe_abc123", url)
        self.assertNotIn("Prod-anifowoche", url)

    def test_new_media_url_uses_environment_folder(self):
        url = self.storage.url("Prod-anifowoche/media/products/robe_abc123.jpg")
        self.assertIn("/Prod-anifowoche/media/products/robe_abc123", url)

    def test_upload_uses_environment_folder(self):
        with mock.patch("cloudinary.uploader.upload") as upload:
            upload.return_value = {"public_id": "Prod-anifowoche/media/products/robe_abc123"}
            from django.core.files.base import ContentFile

            saved = self.storage._save("products/robe.jpg", ContentFile(b"img", name="robe.jpg"))

        self.assertEqual(saved, "Prod-anifowoche/media/products/robe_abc123")
        self.assertEqual(upload.call_args.kwargs["folder"], "Prod-anifowoche/media/products")
